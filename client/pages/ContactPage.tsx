import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MessageCircle, Phone, Clock, Info } from "lucide-react";

const CONTACT_NUMBER = "+1 (347) 944-8770";
const WA_NUMBER = "13479448770";

export default function ContactPage() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const format = (key: string, fallback?: string) => {
    const s = t(key) ?? fallback ?? key;
    return s.replace('{number}', CONTACT_NUMBER);
  };

  const openWhatsApp = (preset?: string) => {
    const text = encodeURIComponent(preset ?? format("contact.whatsappPreset", "Hola, necesito asistencia con una cuenta en Lords Mobile."));
    window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank");
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_NUMBER);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-cinzel font-bold" style={{ color: 'rgba(255, 209, 0, 1)', font: '700 48px/48px Cinzel, serif' }}>{t("contact.title") ?? "Contacto y Soporte"}</h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-3xl mx-auto">{t("contact.description") ?? "Atendemos exclusivamente por WhatsApp para garantizar comunicaciones rápidas, seguras y centralizadas. Para cotizaciones, incluye detalles o el presupuesto generado desde nuestras calculadoras."}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Main card */}
          <Card className="overflow-hidden shadow-lg">
            <div className="p-6 bg-gradient-to-br from-royal to-gold">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/10 rounded-lg">
                  <MessageCircle className="h-6 w-6 text-royal-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-semibold text-white">{t("contact.getInTouch") ?? "Hablemos"}</h2>
                  <p className="mt-1 text-sm text-royal-foreground/90">{t("contact.heroSubtitle") ?? "Atención profesional para compra y venta de cuentas de Lords Mobile."}</p>
                </div>
              </div>
            </div>

            <CardContent>
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="mt-2 text-2xl font-bold" style={{ color: 'rgb(248, 250, 252)', fontSize: '24px', fontWeight: 700, lineHeight: '32px', marginTop: '8px', whiteSpace: 'nowrap' }}>{CONTACT_NUMBER}</div>
                    <div className="text-xs text-muted-foreground mt-1">{t("contact.available24") ?? "Disponible por WhatsApp para ventas y soporte"}</div>

                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:gap-3 gap-3">
                      <Button variant="ghost" onClick={copyNumber} className="h-12 w-full sm:w-auto border justify-center">
                        <Phone className="mr-2 h-4 w-4" />
                        {copied ? (t("contact.copied") ?? "Copiado") : (t("contact.copy") ?? "Copiar")}
                      </Button>

                      <Button onClick={() => openWhatsApp()} className="h-12 w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-medium justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="mr-2 h-4 w-4 inline-block" fill="currentColor" aria-hidden>
                          <path d="M20.52 3.48A11.95 11.95 0 0012 0C5.37 0 .01 5.36 0 12a11.94 11.94 0 001.63 6L0 24l6-1.63A11.94 11.94 0 0012 24c6.63 0 12-5.36 12-12 0-3.2-1.25-6.2-3.48-8.52zM12 22.2c-1.6 0-3.17-.4-4.55-1.16l-.33-.18-3.6.98.98-3.5-.19-.34A9.05 9.05 0 012.8 12 9.2 9.2 0 1112 21.99z" />
                          <path d="M17.54 14.23c-.24-.12-1.41-.69-1.63-.77-.22-.09-.38-.12-.54.12-.16.24-.63.77-.77.93-.14.16-.28.18-.52.06-.24-.12-1.02-.37-1.94-1.2-.72-.63-1.2-1.42-1.34-1.66-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.55-.4-.14 0-.3-.02-.46-.02-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.65 2.42 1.06 2.42.71 2.86.67.44-.04 1.41-.56 1.61-1.1.2-.54.2-1 .14-1.1-.07-.1-.24-.16-.48-.28z" fill="#fff" />
                        </svg>
                        {t("contact.whatsapp") ?? "WhatsApp"}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="bg-background/5 p-4 rounded-md">
                  <h4 className="font-medium text-lg">{t("contact.howTo.title") ?? "Cómo contactar"}</h4>
                  <ol className="mt-2 list-decimal list-inside text-sm space-y-2 text-muted-foreground">
                    <li>{format("contact.howTo.step1", "Envía un mensaje indicando el servicio o cuenta que te interesa.")}</li>
                    <li>{format("contact.howTo.step2", "Adjunta capturas o el presupuesto generado para acelerar la cotización.")}</li>
                    <li>{format("contact.howTo.step3", "Espera confirmación y los pasos a seguir por parte de nuestro equipo.")}</li>
                  </ol>
                </div>

                <div className="text-sm text-muted-foreground">{t("contact.note") ?? "Evita compartir datos sensibles en mensajes iniciales. Nuestro equipo te guiará en cada paso."}</div>
              </div>
            </CardContent>
          </Card>

          {/* Sidebar with quick links and info */}
          <aside className="space-y-4">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>{format("contact.quickLinksTitle", "Enlaces rápidos")}</CardTitle>
                <CardDescription>{format("contact.quickLinksDesc", "Accede a las herramientas más útiles")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3">
                  <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 rounded-md bg-background/5 hover:bg-background/10">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded bg-green-600 flex items-center justify-center text-white">WA</div>
                      <div>
                        <div className="font-medium">{format("contact.whatsappSupport", "Soporte por WhatsApp")}</div>
                        <div className="text-xs text-muted-foreground">{CONTACT_NUMBER}</div>
                      </div>
                    </div>
                    <div className="text-sm text-green-600">{t("contact.open") ?? "Abrir"}</div>
                  </a>

                  <Link to="/accounts" className="block">
                    <div className="p-3 rounded-md bg-gradient-to-r from-gold to-gold-light text-black font-semibold hover:opacity-95 transition">
                      <div className="flex items-center justify-center gap-3">
                        <div className="font-medium">{t("nav.accounts.all") ?? "Todas las cuentas"}</div>
                      </div>
                    </div>
                  </Link>

                  <Link to="/calculators/gems" className="block">
                    <div className="p-3 rounded-md bg-gradient-to-r from-gold to-gold-light text-black font-semibold hover:opacity-95 transition">
                      <div className="flex items-center justify-center gap-3">
                        <div>{(t("nav.calculators.gems") ?? "Calculadora de GEMAS").replace(/gems|gemas/gi, 'GEMAS')}</div>
                      </div>
                    </div>
                  </Link>

                  <div className="p-3 text-sm text-muted-foreground">Para cotizaciones, adjunta la información relevante o el presupuesto desde nuestras herramientas.</div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardContent>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-background/5 rounded">
                    <Clock className="h-5 w-5 text-royal-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium">{format("contact.supportHoursTitle", "Horario de atención")}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{format("contact.supportHours", "Lun - Vie: 9:00 - 20:00 (EST). Solicitudes urgentes por WhatsApp se priorizan.")}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
                  <Info className="h-4 w-4 text-royal-foreground" />
                  <span>{format("contact.note", "Atendemos únicamente por WhatsApp para mantener un flujo seguro y centralizado.")}</span>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
