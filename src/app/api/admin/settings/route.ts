import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getSiteSettings,
  saveSiteSettings,
  type SiteSettings,
} from "@/lib/site-settings-store";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<SiteSettings>;
    const current = await getSiteSettings();

    const updated = await saveSiteSettings({
      heroTitle: body.heroTitle?.trim() || current.heroTitle,
      heroSubtitle: body.heroSubtitle?.trim() || current.heroSubtitle,
      promoBannerEnabled:
        typeof body.promoBannerEnabled === "boolean"
          ? body.promoBannerEnabled
          : current.promoBannerEnabled,
      promoBannerText:
        body.promoBannerText !== undefined
          ? body.promoBannerText.trim()
          : current.promoBannerText,
      whatsappNumber: body.whatsappNumber?.trim() || current.whatsappNumber,
      email: body.email?.trim() || current.email,
      instagramUrl: body.instagramUrl?.trim() || current.instagramUrl,
      tiktokUrl: body.tiktokUrl?.trim() || current.tiktokUrl,
      sections: {
        showWhyUs: body.sections?.showWhyUs ?? current.sections.showWhyUs,
        showServices:
          body.sections?.showServices ?? current.sections.showServices,
        showPortfolio:
          body.sections?.showPortfolio ?? current.sections.showPortfolio,
        showPricing: body.sections?.showPricing ?? current.sections.showPricing,
        showFaq: body.sections?.showFaq ?? current.sections.showFaq,
      },
    });

    revalidatePath("/");
    revalidatePath("/order");
    return NextResponse.json({ ok: true, settings: updated });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
