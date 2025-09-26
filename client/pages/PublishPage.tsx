import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

export default function PublishPage() {
  const { t } = useI18n();
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestWhatsapp, setGuestWhatsapp] = useState("");
  const [guestTelegram, setGuestTelegram] = useState("");

  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [power,setPower] = useState('');
  const [realm,setRealm] = useState('');
  const [price,setPrice] = useState('');
  const [commission,setCommission] = useState('');
  const [category,setCategory] = useState('');
  const [treasures,setTreasures] = useState('');
  const [heroes11k,setHeroes11k] = useState('');
  const [mythicPieces,setMythicPieces] = useState('');
  const [baronJewels,setBaronJewels] = useState('');
  const [p2pHeroes,setP2PHeroes] = useState('');
  const [armyJewels,setArmyJewels] = useState('');
  const [guildRealm,setGuildRealm] = useState('');
  const [frameEvent,setFrameEvent] = useState('');
  const [vinculations,setVinculations] = useState<string[]>([]);
  const [images,setImages] = useState<File[]>([]);
  const [submitting,setSubmitting] = useState(false);

  const toggleVinc = (name: string) => {
    setVinculations(prev => prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name]);
  };

  const submit = async (e: any) => {
    e.preventDefault();
    if (!guestEmail || !guestPhone) {
      alert(t('publish.alerts.requiredEmailPhone'));
      return;
    }
    if (!title || !description || !price) {
      alert(t('publish.alerts.requiredTitleDescPrice'));
      return;
    }
    if (!images.length) {
      alert(t('publish.alerts.requiredImages'));
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      // Guest contact (private)
      fd.append('guest_email', guestEmail);
      fd.append('guest_phone', guestPhone);
      if (guestWhatsapp) fd.append('guest_whatsapp', guestWhatsapp);
      if (guestTelegram) fd.append('guest_telegram', guestTelegram);

      // Ad core
      fd.append('title', title);
      fd.append('description', description);
      if (power) fd.append('power', power);
      if (realm) fd.append('realm', realm);
      fd.append('price', price);
      if (commission) fd.append('commission', commission);
      if (category) fd.append('category', category);

      // details
      if (treasures) fd.append('treasures', JSON.stringify({ raw: treasures }));
      if (heroes11k) fd.append('heroes_11k', heroes11k);
      if (mythicPieces) fd.append('mythic_pieces', mythicPieces);
      if (baronJewels) fd.append('baron_jewels', baronJewels);
      if (p2pHeroes) fd.append('p2p_heroes', p2pHeroes);
      if (armyJewels) fd.append('army_jewels', armyJewels);

      // guild info
      if (guildRealm) fd.append('guild_info', JSON.stringify({ realm: guildRealm }));
      if (frameEvent) fd.append('frame_event', frameEvent);

      // vinculations
      if (vinculations.length) fd.append('vinculations', JSON.stringify(vinculations));

      // images
      images.forEach(f => fd.append('images', f, f.name));

      const res = await fetch('/api/ads/guest', { method: 'POST', body: fd });
      const body = await res.json();
      if (!res.ok) throw body;
      alert(t('publish.alerts.success'));

      // reset
      setGuestEmail(''); setGuestPhone(''); setGuestWhatsapp(''); setGuestTelegram('');
      setTitle(''); setDescription(''); setPower(''); setRealm(''); setPrice(''); setCommission(''); setCategory(''); setImages([]);
      setTreasures(''); setHeroes11k(''); setMythicPieces(''); setBaronJewels(''); setP2PHeroes(''); setArmyJewels(''); setGuildRealm(''); setFrameEvent(''); setVinculations([]);
    } catch (err: any) {
      alert(err?.error || t('publish.alerts.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="bg-card/60 border-royal ring-1 ring-royal/30">
        <CardHeader>
          <CardTitle className="font-cinzel text-royal">{t('publish.title')}</CardTitle>
          <CardDescription>{t('publish.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-6">
            <div className="p-4 rounded-md border border-border bg-background/40">
              <div className="font-semibold mb-3">{t('publish.contact.title')}</div>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">{t('publish.fields.email')}</label>
                  <Input type="email" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm">{t('publish.fields.phone')}</label>
                  <Input placeholder="+34 600 000 000" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm">{t('publish.fields.whatsapp')}</label>
                  <Input placeholder="+34 600 000 000" value={guestWhatsapp} onChange={e => setGuestWhatsapp(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm">{t('publish.fields.telegram')}</label>
                  <Input placeholder="@usuario" value={guestTelegram} onChange={e => setGuestTelegram(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm">{t('publish.ad.title')}</label>
                <Input value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.price')}</label>
                <Input value={price} onChange={e => setPrice(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="text-sm">{t('publish.ad.description')}</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} required className="w-full rounded-md border p-2 bg-background text-foreground" rows={5} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm">{t('publish.ad.power')}</label>
                <Input value={power} onChange={e => setPower(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.realm')}</label>
                <Input value={realm} onChange={e => setRealm(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm">{t('publish.ad.commission')}</label>
                <Select value={commission} onValueChange={(v) => setCommission(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona comisión" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Incluida">Incluida</SelectItem>
                    <SelectItem value="+MM">+MM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.category')}</label>
                <Select value={category} onValueChange={(v) => setCategory(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      'Emperor','Full Champ','Semi Champ','Low Might','Full Mythic','Semi RL','Rally Trap','Filler T5','Filler T4','Hyper','Guild'
                    ].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm">{t('publish.ad.treasures')}</label>
                <Input value={treasures} onChange={e => setTreasures(e.target.value)} placeholder="Ej: Caja legendaria, cofre raro..." />
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.heroes11k')}</label>
                <Select value={heroes11k} onValueChange={(v) => setHeroes11k(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona cantidad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0</SelectItem>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-sm">{t('publish.ad.mythicPieces')}</label>
                <Input value={mythicPieces} onChange={e => setMythicPieces(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.baronJewels')}</label>
                <Input value={baronJewels} onChange={e => setBaronJewels(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.p2pHeroes')}</label>
                <Input value={p2pHeroes} onChange={e => setP2PHeroes(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="text-sm">{t('publish.ad.armyJewels')}</label>
                <Input value={armyJewels} onChange={e => setArmyJewels(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">{t('publish.ad.guildRealm')}</label>
                <Input value={guildRealm} onChange={e => setGuildRealm(e.target.value)} />
              </div>
            </div>

            <div className="mt-2">
              <label className="text-sm">{t('publish.ad.frameEvent')}</label>
              <Input value={frameEvent} onChange={e => setFrameEvent(e.target.value)} placeholder="5" />
            </div>

            <div className="mt-2">
              <label className="text-sm">{t('publish.ad.vinculations')}</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {['Gmail','Google Play','Facebook','Game Center','Huawei AppGallery','Amazon','WeChat','Steam','IGG Account'].map((v) => (
                  <label key={v} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={vinculations.includes(v)} onChange={() => toggleVinc(v)} />
                    <span>{v}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm">{t('publish.ad.images')}</label>
              <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files || []))} />
              <div className="text-xs text-muted-foreground">{t('publish.ad.imagesHint')}</div>
            </div>

            <div>
              <Button type="submit" disabled={submitting}>{submitting ? t('publish.buttons.submitting') : t('publish.buttons.submit')}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
