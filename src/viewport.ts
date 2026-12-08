/**
 * iOS-Lücke (--ios-gap) als CSS-Variable – nur für den Abstand unter der unteren Leiste.
 *
 * HINTERGRUND: In einer iPhone-App vom Home-Bildschirm mit
 * `apple-mobile-web-app-status-bar-style: black-translucent` zeichnet iOS (beobachtet
 * auf iOS 26) Elemente nur bis ~59 pt über dem Bildschirmrand. Darunter erscheint nur
 * die Hintergrundfarbe von html/body (in styles.css = Leistenfarbe). Dieser Streifen
 * deckt die Home-Indicator-Linie schon ab, deshalb zieht die Leiste ihn von ihrem
 * safe-area-Abstand unten ab.
 *
 * Die HÖHE der App kommt bewusst NICHT von hier: Der Rahmen ist `position: fixed` mit
 * top und bottom 0, die Höhe bestimmt der Browser. Zwei frühere Versuche sind
 * gescheitert – bitte nicht wieder einbauen:
 *  1. Rahmen auf screen.height strecken → unterer Teil der Leiste abgeschnitten.
 *  2. Rahmenhöhe = innerHeight beim Start → iOS meldet beim Start kurz die volle Höhe
 *     und korrigiert sie ohne Ereignis → „Turnier starten“ abgeschnitten.
 *
 * Misst die Lücke deshalb mehrfach (beim Start, kurz danach, bei jeder Größenänderung).
 * Ist der Wert einen Moment falsch, ist höchstens der Abstand unter der Leiste kurz zu
 * groß – abgeschnitten wird nichts. Behebt Apple das Verhalten, ist --ios-gap 0.
 */
export function initSafeAreaGap(): void {
  const root = document.documentElement;
  const update = () => {
    // Höhe, die der Browser für fixed-Elemente nutzt (= sichtbarer Bereich, den iOS zeichnet)
    const h = root.clientHeight || window.innerHeight;
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const portrait = h >= window.innerWidth;
    const fullWidth = Math.abs(window.screen.width - window.innerWidth) <= 1;
    const gap = iosStandalone && portrait && fullWidth ? Math.max(0, window.screen.height - h) : 0;
    root.style.setProperty('--ios-gap', `${gap}px`);
  };
  update();
  for (const ms of [100, 500, 1500, 3000]) setTimeout(update, ms);
  window.addEventListener('resize', update);
  window.visualViewport?.addEventListener('resize', update);
  window.addEventListener('orientationchange', () => setTimeout(update, 300));
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
}
