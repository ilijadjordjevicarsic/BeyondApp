const tasks = {
  proizvodnja: [
    {
      id: "100",
      ime: "Tofu Rinfuz",
      procesi: [
        {
          id: "1001",
          ime: "Potapanje soje",
          normativ: 0,
          mernaJedinica: "kg",
        },
        { id: "1002", ime: "Izrada tofua", normativ: 0, mernaJedinica: "kg" },
        { id: "1003", ime: "Sečenje", normativ: 0, mernaJedinica: "kg" },
      ],
      pasterizacija: false,
    },
    {
      id: "101",
      ime: "Seitan Sirovi Rinfuz",
      procesi: [
        {
          id: "1011",
          ime: "Izrada seitana",
          normativ: 0,
          mernaJedinica: "kg",
        },
      ],
      pasterizacija: false,
    },
  ],
  prerada: [
    {
      id: "200",
      ime: "Tofu Dimljeni",
      source: require("../assets/tofu_dimljeni.png"),
      procesi: [
        { id: "2001", ime: "Mariniranje", normativ: 0, mernaJedinica: "kg" },
        { id: "2002", ime: "Pečenje", normativ: 0, mernaJedinica: "kg" },
        {
          id: "2003",
          ime: "Sečenje i pakovanje",
          normativ: 0,
          mernaJedinica: "kg",
        },
        { id: "2004", ime: "Etiketiranje", normativ: 0, mernaJedinica: "kg" },
      ],
      pasterizacija: true,
    },
    {
      id: "201",
      ime: "Tofu Gril",
      source: require("../assets/tofu_gril.png"),
      procesi: [
        { id: "2011", ime: "Mariniranje", normativ: 0, mernaJedinica: "kg" },
        { id: "2012", ime: "Pečenje", normativ: 0, mernaJedinica: "kg" },
        {
          id: "2013",
          ime: "Sečenje i pakovanje",
          normativ: 0,
          mernaJedinica: "kom",
        },
        { id: "2014", ime: "Etiketiranje", normativ: 0, mernaJedinica: "kom" },
      ],
      pasterizacija: true,
    },
  ],
  pakovanje: [
    {
      id: 300,
      ime: "Psilijum",
      procesi: [
        {
          id: 3001,
          ime: "Etiketiranje",
          normativ: 0,
          mernaJedinica: "kom",
        },
        {
          id: 3002,
          ime: "Punjenje",
          normativ: 0,
          mernaJedinica: "kom",
        },
        {
          id: 3003,
          ime: "Zatvaranje",
          normativ: 0,
          mernaJedinica: "kom",
        },
        {
          id: 3004,
          ime: "Pakovanje",
          normativ: 0,
          mernaJedinica: "kom",
        },
      ],
      pasterizacija: false,
    },
  ],
  ostalo: [
    {
      id: 4001,
      ime: "Čišćenje",
      mernaJedinica: "kom",
    },
    {
      id: 4002,
      ime: "Pasterizacija",
      mernaJedinica: "kom",
    },
  ],
};
export default tasks;
