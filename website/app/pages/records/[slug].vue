<template>
  <div>
    <RecordHeader />
    <main>
      <section class="app-padding record__intro prose">
        <p>
          Il Castello di Torrechiara è un imponente maniero situato sulle colline che dominano la Val Parma, in provincia di Parma, nei pressi del borgo medievale di Torrechiara, frazione del comune di Langhirano. Costruito nel XV secolo, il castello fonde in modo armonioso elementi medievali e rinascimentali, rappresentando una delle strutture fortificate più scenografiche e meglio conservate d'Italia.
        </p>
        <p>
          La sua posizione strategica e panoramica non solo ne sottolinea l'importanza difensiva, ma lo rende anche un simbolo di potere e prestigio. Il maniero è inserito nel circuito dell'Associazione dei Castelli del Ducato di Parma, Piacenza e Pontremoli ed è stato dichiarato monumento nazionale italiano nel 1911.
        </p>
      </section>
      <section style="margin-top: 48px;">
        <dl class="app-padding record__info">
          <RecordItem title="Sito Ufficiale">
            <UiButton to="https://castellidelducato.it" size="sm" label="Castello di Torrechiara" />
          </RecordItem>
          <RecordItem title="Social">
            <ul>
              <li>
                <UiButton to="https://www.instagram.com/castelloditorrechiara" size="sm" label="Instagram" />
              </li>
              <li>
                <UiButton to="https://www.facebook.com/CastelloDiTorrechiara" size="sm" label="Facebook" />
              </li>
            </ul>
          </RecordItem>
          <RecordItem title="Siti correlati">
            <ul>
              <li>
                <UiButton to="https://it.wikipedia.org/wiki/Castello_di_Torrechiara" size="sm" label="Il Castello di Torrechiara – Wikipedia" />
              </li>
              <li>
                <UiButton to="https://cultura.gov.it/index.php/luogo/castello-di-torrechiara#:~:text=Il%20castello%20di%20Torrechiara,%20composto%20dal%20maniero%20e%20dall'antico%20borgo" size="sm" label="Castello di Torrechiara – Ministero della cultura" />
              </li>
            </ul>
          </RecordItem>
          <RecordItem title="Collegamenti esterni">
            <ul>
              <li>
                <UiButton to="https://www.castellidelducato.it/castellidelducato/castello.asp?el=castello-di-torrechiara" size="sm" label="Castelli del Ducato" />
              </li>
              <li>
                <UiButton to="https://it.wikipedia.org/wiki/Associazione_dei_Castelli_del_Ducato_di_Parma,_Piacenza_e_Pontremoli" size="sm" label="Associazione dei Castelli del Ducato di Parma, Piacenza e Pontremoli – Wikipedia" />
              </li>
            </ul>
          </RecordItem>
          <RecordItem title="Indirizzo">
            <ul>
              <li> Strada del Castello 1 – 43013 Torrechiara (PR) </li>
              <li>
                <UiButton to="https://www.google.com/maps/place/Castello+di+Torrechiara/@44.6557013,10.2733603,310m/data=!3m1!1e3!4m6!3m5!1s0x478072e639568ed1:0xddb670b7726e965c!8m2!3d44.6552924!4d10.2737692!16s%2Fm%2F02r8tz4?entry=ttu&g_ep=EgoyMDI0MTAwNS4wIKXMDSoASAFQAw%3D%3D" size="sm" label="Naviga" />
              </li>
            </ul>
          </RecordItem>
        </dl>
        <RecordMap :center="[10.2693, 44.6446]" :zoom="14" :marker="[10.2693, 44.6446]" />
        <dl class="app-padding record__info">
          <RecordItem title="Giorni di apertura">
            Da martedì a domenica. (lunedì chiuso)
          </RecordItem>
          <RecordItem title="Orari di apertura">
            Da martedì a venerdì dalle 9.00 alle 15.00 (ultimo ingresso 14.30); sabato, domenica e festivi dalle 11.00 alle 17.00 (ultimo ingresso 16.30)
          </RecordItem>
          <RecordItem title="Biglietti">
            Intero € 5,00. Agevolato € 2,00 giovani di età compresa tra i 18 e i 25 anni. Gratuito per tutti i cittadini di età inferiore a 18 anni.
          </RecordItem>
          <RecordItem title="Prenotazione">
            Domenica e festivi prenotazione obbligatoria
          </RecordItem>
          <RecordItem title="Telefono">
            <UiButton to="tel:+390521355255" size="sm" label="+39 0521355255" />
          </RecordItem>
          <RecordItem title="Email">
            <UiButton to="mailto:cm-pil@cultura.gov.it" size="sm" label="cm-pil@cultura.gov.it" />
          </RecordItem>
        </dl>
      </section>

      <RecordGallery :items="gallery" style="margin-top: 48px" />

      <section class="app-padding record__storytelling">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid minima, eveniet ex quasi, enim eum delectus et ipsa nisi tenetur maxime voluptates fugit magnam eligendi suscipit voluptatum cum qui explicabo.
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  theme: 'dark',
})

const gallery = ref([
  { src: '/images/items/castello-di-torrechiara/gallery-1.jpg', alt: 'Vista del castello dall\'alto', width: 640, height: 480, username: 'lolloespo90' },
  { src: '/images/items/castello-di-torrechiara/gallery-2.jpg', alt: 'Dettaglio dell\'architettura del castello', width: 643, height: 480, username: 'floriana_avellino' },
  { src: '/images/items/castello-di-torrechiara/gallery-3.jpg', alt: 'Cortile interno e archi', width: 480, height: 480, username: 'mattia_ruffoni' },
  { src: '/images/items/castello-di-torrechiara/gallery-4.jpg', alt: 'Sale affrescate del castello', width: 480, height: 480, username: 'mattia_ruffoni' },
  { src: '/images/items/castello-di-torrechiara/gallery-5.jpg', alt: 'Torre angolare al tramonto', width: 385, height: 480, username: 'zano1993' },
  { src: '/images/items/castello-di-torrechiara/gallery-6.jpg', alt: 'Particolare dei loggiati panoramici', width: 478, height: 480, username: 'lolloespo90' },
])
</script>

<style lang="postcss" scoped>
main {
  display: flex;
  flex-direction: column;
  gap: var(--app-padding);

  .record__intro,
  .record__storytelling {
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
