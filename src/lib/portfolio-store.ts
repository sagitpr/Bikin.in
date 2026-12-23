import { promises as fs } from "node:fs";
import path from "node:path";
import {
  portfolioProjects,
  type PortfolioProjectItem,
} from "@/data/portfolio";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio-projects.json");

async function ensureDataFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(portfolioProjects, null, 2),
      "utf-8"
    );
  }
}

export async function getPortfolioProjects(): Promise<PortfolioProjectItem[]> {
  try {
    await ensureDataFile();
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as PortfolioProjectItem[];
    }
    return portfolioProjects;
  } catch {
    return portfolioProjects;
  }
}

export async function savePortfolioProjects(
  projects: PortfolioProjectItem[]
): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(projects, null, 2), "utf-8");
}

export async function addPortfolioProject(
  input: Omit<PortfolioProjectItem, "id">
): Promise<PortfolioProjectItem> {
  const projects = await getPortfolioProjects();
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const newItem: PortfolioProjectItem = {
    ...input,
    id: `${slugBase || "project"}-${Date.now().toString(36)}`,
  };
  const updated = [newItem, ...projects];
  await savePortfolioProjects(updated);
  return newItem;
}

export async function deletePortfolioProject(id: string): Promise<boolean> {
  const projects = await getPortfolioProjects();
  const filtered = projects.filter((item) => item.id !== id);
  if (filtered.length === projects.length) {
    return false;
  }
  await savePortfolioProjects(filtered);
  return true;
}
