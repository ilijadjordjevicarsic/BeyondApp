import { useState } from "react";
import PotvrdaModal from "./potvrdaModal";
import SlanjeModal from "./slanjeModal";
import { useStateContext } from "../db/state";
import { finalnoZavrsiPaket } from "../db/paketiAkcije";
import { javiAkoNijePoslato } from "../db/redSlanja";

// "Finalno završi paket": asks first, then ends the package for everyone
// (db/paketiAkcije.js) while "Slanje podataka u bazu..." is shown.
// props: paketId, visible, onNe, onZavrseno
const FinalnoZavrsiPaket = ({ paketId, visible, onNe, onZavrseno }) => {
  const { state, dispatch } = useStateContext();
  const [slanje, setSlanje] = useState(false);
  const paket = state.paketi?.[paketId];

  const zavrsi = async () => {
    // The latest package (with everything just put in)
    const trenutni = state.paketi?.[paketId];
    if (!trenutni) {
      onNe?.();
      return;
    }
    setSlanje(true);
    const rezultat = await finalnoZavrsiPaket(
      trenutni,
      state.trenutniTaskovi,
      dispatch,
    );
    setSlanje(false);
    onZavrseno?.();
    javiAkoNijePoslato(rezultat);
  };

  return (
    <>
      <PotvrdaModal
        visible={visible && !!paket && !slanje}
        pitanje="Da li želite da finalno završite paket za:"
        ime={paket ? `${paket.primalac}?` : ""}
        onDa={zavrsi}
        onNe={onNe}
      />
      <SlanjeModal visible={slanje} />
    </>
  );
};

export default FinalnoZavrsiPaket;
