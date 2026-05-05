<template>
  <div>
    <RecordHeader />
    <main style="height: 200vh;">
      <section class="app-padding record__intro prose">
        <p>
          Il Castello di Torrechiara è un imponente maniero situato sulle colline che dominano la Val Parma, in provincia di Parma, nei pressi del borgo medievale di Torrechiara, frazione del comune di Langhirano. Costruito nel XV secolo, il castello fonde in modo armonioso elementi medievali e rinascimentali, rappresentando una delle strutture fortificate più scenografiche e meglio conservate d'Italia.
        </p>
        <p>
          La sua posizione strategica e panoramica non solo ne sottolinea l'importanza difensiva, ma lo rende anche un simbolo di potere e prestigio. Il maniero è inserito nel circuito dell'Associazione dei Castelli del Ducato di Parma, Piacenza e Pontremoli ed è stato dichiarato monumento nazionale italiano nel 1911.
        </p>
      </section>
      <section style="margin-top: 48px;">
        <ul class="app-padding record__info">
          <RecordItem as="li" title="Sito Ufficiale">
            <li>
              <UiButton to="https://castellidelducato.it" size="sm" label="Castello di Torrechiara" />
            </li>
          </RecordItem>
          <RecordItem as="li" title="Social">
            <li>
              <UiButton to="https://www.instagram.com/castelloditorrechiara" size="sm" label="Instagram" />
            </li>
            <li>
              <UiButton to="https://www.facebook.com/CastelloDiTorrechiara" size="sm" label="Facebook" />
            </li>
          </RecordItem>
          <RecordItem as="li" title="Siti correlati">
            <li>
              <UiButton to="https://it.wikipedia.org/wiki/Castello_di_Torrechiara" size="sm" label="Il Castello di Torrechiara – Wikipedia" />
            </li>
            <li>
              <UiButton to="https://cultura.gov.it/index.php/luogo/castello-di-torrechiara#:~:text=Il%20castello%20di%20Torrechiara,%20composto%20dal%20maniero%20e%20dall'antico%20borgo" size="sm" label="Castello di Torrechiara – Ministero della cultura" />
            </li>
          </RecordItem>
          <RecordItem as="li" title="Collegamenti esterni">
            <li>
              <UiButton to="https://www.castellidelducato.it/castellidelducato/castello.asp?el=castello-di-torrechiara" size="sm" label="Castelli del Ducato" />
            </li>
            <li>
              <UiButton to="https://it.wikipedia.org/wiki/Associazione_dei_Castelli_del_Ducato_di_Parma,_Piacenza_e_Pontremoli" size="sm" label="Associazione dei Castelli del Ducato di Parma, Piacenza e Pontremoli – Wikipedia" />
            </li>
          </RecordItem>
          <RecordItem as="li" title="Indirizzo">
            <li> Strada del Castello 1 – 43013 Torrechiara (PR) </li>
            <li>
              <UiButton to="https://www.google.com/maps/place/Castello+di+Torrechiara/@44.6557013,10.2733603,310m/data=!3m1!1e3!4m6!3m5!1s0x478072e639568ed1:0xddb670b7726e965c!8m2!3d44.6552924!4d10.2737692!16s%2Fm%2F02r8tz4?entry=ttu&g_ep=EgoyMDI0MTAwNS4wIKXMDSoASAFQAw%3D%3D" size="sm" label="Naviga" />
            </li>
          </RecordItem>
        </ul>
        <RecordMap :center="[10.2693, 44.6446]" :zoom="14" :marker="[10.2693, 44.6446]" />
        <ul class="app-padding record__info">
          <RecordItem as="li" title="Giorni di apertura">
            <li> Da martedì a domenica. (lunedì chiuso) </li>
          </RecordItem>
          <RecordItem as="li" title="Orari di apertura">
            <li> Da martedì a venerdì dalle 9.00 alle 15.00 (ultimo ingresso 14.30); sabato, domenica e festivi dalle 11.00 alle 17.00 (ultimo ingresso 16.30) </li>
          </RecordItem>
          <RecordItem as="li" title="Biglietti">
            <li> Intero € 5,00. Agevolato € 2,00 giovani di età compresa tra i 18 e i 25 anni. Gratuito per tutti i cittadini di età inferiore a 18 anni. </li>
          </RecordItem>
          <RecordItem as="li" title="Prenotazione">
            <li> Domenica e festivi prenotazione obbligatoria </li>
          </RecordItem>
          <RecordItem as="li" title="Telefono">
            <li>
              <UiButton to="tel:+390521355255" size="sm" label="+39 0521355255" />
            </li>
          </RecordItem>
          <RecordItem as="li" title="Email">
            <li>
              <UiButton to="mailto:cm-pil@cultura.gov.it" size="sm" label="cm-pil@cultura.gov.it" />
            </li>
          </RecordItem>
        </ul>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  theme: 'dark',
})
</script>

<style lang="postcss" scoped>
main {
  display: flex;
  flex-direction: column;
  gap: var(--app-padding);

  .record__intro {
    max-width: 65ch;
    margin: 96px auto;
  }

  .record__info {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}
</style>
