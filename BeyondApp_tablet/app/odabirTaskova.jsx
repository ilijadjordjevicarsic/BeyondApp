import { StyleSheet, View, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Dugme from "../components/dugme";
import { boje, font, radijus, razmak, visina } from "../constants/theme";
import { useState } from "react";
import { useStateContext } from "../db/state";
import { useEffect } from "react";
import { useNavigation } from "expo-router";
import tasks from "../db/tasks";
import ZapocetTask from "../components/zapocetTask";
import TaskLista from "../components/taskLista";
import { DefaultText } from "../components/text";

// Tabs in order; izabraniTab is the index
const TABOVI = [
  { kljuc: "proizvodnja", naziv: "Proizvodnja" },
  { kljuc: "prerada", naziv: "Prerada" },
  { kljuc: "pakovanje", naziv: "Pakovanje" },
  { kljuc: "ostalo", naziv: "Ostalo" },
];

const OdabirTaskova = () => {
  const { state, dispatch } = useStateContext();
  const insets = useSafeAreaInsets();

  // The worker's unfinished tasks: running ones (usually one, more when a
  // paused one was continued with Nastavi held for 2s), the rest paused by hand
  const mojiTaskovi = state.trenutniTaskovi.filter(
    (item) => item.radnikId === state.trenutniRadnik.id,
  );
  const aktivni = mojiTaskovi.filter((t) => !t.rucnoPauziran);
  const pauzirani = mojiTaskovi.filter((t) => t.rucnoPauziran);

  const [izabraniTab, setIzabraniTab] = useState(1); // "Prerada", as before

  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerTitle: `${state.trenutniRadnik.ime}` });
  }, [navigation]);

  const aktivniTab = TABOVI[izabraniTab];
  const nista = () => {};

  // Above the product list (scrolls together with it): paused tasks, then tabs
  const zaglavljeListe = (
    <>
      {pauzirani.length > 0 && (
        <View style={styles.pauziraniOkvir}>
          <DefaultText style={styles.uTokuNaslov}>Pauzirani procesi</DefaultText>
          {pauzirani.map((item) => (
            <ZapocetTask
              trenutniTask={item}
              key={item.grupaId ?? item.taskId}
              callback={nista}
              kompaktno
            />
          ))}
          <DefaultText style={[styles.uTokuNaslov, styles.drugiNaslov]}>
            Započni novi proces
          </DefaultText>
        </View>
      )}

      {/* Tabs: one segmented control, selected tab in navy */}
      <View id="dugmici" style={styles.tabovi}>
        {TABOVI.map((tab, i) => (
          <Pressable
            key={tab.kljuc}
            accessibilityRole="tab"
            onPress={() => setIzabraniTab(i)}
            style={({ pressed }) => [
              styles.tab,
              pressed && izabraniTab !== i && styles.tabPritisnut,
              izabraniTab === i && styles.tabIzabran,
            ]}
          >
            <DefaultText
              style={[styles.tabTekst, izabraniTab === i && styles.tabTekstIzabran]}
            >
              {tab.naziv}
            </DefaultText>
          </Pressable>
        ))}
      </View>
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: boje.pozadina }}>
      {state.trenutnaLokacija == "Nis" ? (
        <View
          style={[
            styles.container,
            {
              paddingLeft: razmak.xl + insets.left,
              paddingRight: razmak.xl + insets.right,
            },
          ]}
        >
          {aktivni.length > 0 ? (
            // Running tasks on top, paused ones below (all scrolls)
            <ScrollView
              id="selekcija"
              style={styles.taskView}
              contentContainerStyle={[
                styles.taskViewList,
                { paddingBottom: razmak.xl + insets.bottom },
              ]}
            >
              <DefaultText style={styles.uTokuNaslov}>
                {aktivni.length > 1 ? "Procesi u toku" : "Proces u toku"}
              </DefaultText>
              {aktivni.map((item) => (
                <ZapocetTask
                  trenutniTask={item}
                  key={item.grupaId ?? item.taskId}
                  callback={nista}
                />
              ))}
              {pauzirani.length > 0 && (
                <>
                  <DefaultText style={[styles.uTokuNaslov, styles.drugiNaslov]}>
                    Pauzirani procesi
                  </DefaultText>
                  {pauzirani.map((item) => (
                    <ZapocetTask
                      trenutniTask={item}
                      key={item.grupaId ?? item.taskId}
                      callback={nista}
                      kompaktno
                    />
                  ))}
                </>
              )}
            </ScrollView>
          ) : (
            // One scroll for everything: paused tasks, tabs, search, products
            <TaskLista
              // key resets the search when switching tabs
              key={aktivniTab?.kljuc ?? "nema"}
              items={(aktivniTab && tasks[aktivniTab.kljuc]) || []}
              osoba={state.trenutniRadnik}
              callback={nista}
              zaglavlje={zaglavljeListe}
              dnoPadding={insets.bottom}
            />
          )}
        </View>
      ) : (
        <View style={styles.komercijalistaView}>
          <Dugme naslov="Transport" veliko onPress={() => {}} />
          <Dugme naslov="Komercijalne aktivnosti" veliko onPress={() => {}} />
        </View>
      )}
    </View>
  );
};

export default OdabirTaskova;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabovi: {
    flexDirection: "row",
    backgroundColor: boje.povrsina,
    borderRadius: radijus.m,
    borderWidth: 1,
    borderColor: boje.ivica,
    padding: razmak.xs + 1,
    marginBottom: razmak.l,
    gap: razmak.xs,
  },
  tab: {
    flex: 1,
    minHeight: visina.dugme,
    borderRadius: radijus.s,
    alignItems: "center",
    justifyContent: "center",
  },
  tabPritisnut: {
    backgroundColor: boje.plavaSvetla,
  },
  tabIzabran: {
    backgroundColor: boje.primarna,
  },
  tabTekst: {
    fontSize: font.veliki,
    fontWeight: "600",
    color: boje.primarna,
  },
  tabTekstIzabran: {
    color: boje.bela,
  },
  taskView: {
    flex: 1,
  },
  taskViewList: {
    paddingTop: razmak.xl,
  },
  drugiNaslov: {
    marginTop: razmak.l,
  },
  pauziraniOkvir: {
    marginBottom: razmak.s,
  },
  uTokuNaslov: {
    fontSize: font.podnaslov,
    fontWeight: "700",
    color: boje.navy,
    marginBottom: razmak.m,
  },
  komercijalistaView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: razmak.xl,
  },
});
