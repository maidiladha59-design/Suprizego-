import type { ComponentType } from "react";
import { BalonKejutan, Atap, Halte, Jendela, KadoBertumpuk, KeretaPesta, KotakPos, KueMalam, Lampion, Loker, Lorong, PinataPesta, TamanLampu, ToplesPermen } from "@/components/landing/design-art-a";
import { Bianglala, BeruangTambal, BungaLayu, HujanReda, JembatanDamai, KotakCincin, MangkukEmas, Mercusuar, PayungBersama, PerahuKertas, PiknikSenja, RasiKita, RumahKita, TeplesKenangan } from "@/components/landing/design-art-b";
import { BolaSalju, GerbangKampus, GulunganIjazah, HariToga, KotakSuratMerahMuda, LenteraRindu, Loteng, MerahPutih, PanggungSelamat, PapanTulis, PerpusTerakhir, PestaSahabat, PialaJuara, RoketCita, TamanIbu } from "@/components/landing/design-art-c";

/** Satu thumbnail vektor per desain galeri, dipetakan lewat id galeri. */
const ART: Record<string, ComponentType> = {
  "pengakuan-loker": Loker,
  "pengakuan-jendela": Jendela,
  "pengakuan-kotak-pos": KotakPos,
  "pengakuan-atap": Atap,
  "pengakuan-lorong": Lorong,
  "pengakuan-halte": Halte,
  "pengakuan-lampion": Lampion,
  "ulang-tahun-kue": KueMalam,
  "ulang-tahun-balon": BalonKejutan,
  "ulang-tahun-pinata": PinataPesta,
  "ulang-tahun-kado": KadoBertumpuk,
  "ulang-tahun-toples": ToplesPermen,
  "ulang-tahun-kereta": KeretaPesta,
  "ulang-tahun-taman": TamanLampu,
  "anniversary-rasi": RasiKita,
  "anniversary-rumah": RumahKita,
  "anniversary-cincin": KotakCincin,
  "anniversary-bianglala": Bianglala,
  "anniversary-toples": TeplesKenangan,
  "anniversary-mercusuar": Mercusuar,
  "anniversary-piknik": PiknikSenja,
  "minta-maaf-hujan": HujanReda,
  "minta-maaf-mangkuk": MangkukEmas,
  "minta-maaf-bunga": BungaLayu,
  "minta-maaf-perahu": PerahuKertas,
  "minta-maaf-payung": PayungBersama,
  "minta-maaf-jembatan": JembatanDamai,
  "minta-maaf-beruang": BeruangTambal,
  "wisuda-toga": HariToga,
  "wisuda-roket": RoketCita,
  "wisuda-panggung": PanggungSelamat,
  "wisuda-gerbang": GerbangKampus,
  "wisuda-perpus": PerpusTerakhir,
  "wisuda-ijazah": GulunganIjazah,
  "wisuda-piala": PialaJuara,
  "kenangan-loteng": Loteng,
  "kenangan-salju": BolaSalju,
  "kenangan-lentera": LenteraRindu,
  "kenangan-merah-putih": MerahPutih,
  "kenangan-taman-ibu": TamanIbu,
  "kenangan-papan-tulis": PapanTulis,
  "kenangan-kotak-surat": KotakSuratMerahMuda,
  "kenangan-pesta-sahabat": PestaSahabat,
};

export function hasDesignArt(id: string) {
  return id in ART;
}

export function DesignArt({ id }: { id: string }) {
  const Art = ART[id];
  return Art ? <Art /> : <div className="size-full bg-ink" aria-hidden="true" />;
}
