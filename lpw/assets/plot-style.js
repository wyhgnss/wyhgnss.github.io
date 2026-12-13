// Keep Plotly labels in sync with the responsive text on both pages.
const lpwPlotStyle = (() => {
  const compact = window.matchMedia("(max-width: 580px)");

  function readingSize() {
    return Math.ceil(parseFloat(getComputedStyle(document.body).fontSize));
  }

  // Projected 3D axes appear larger than labels in the flat plots.
  function plotSize(size, stack) {
    return stack ? Math.round(size * 0.8) : size;
  }

  function text(color, { stack = false } = {}) {
    const size = readingSize();
    return {
      font: { color, family: "Inter, sans-serif", size: plotSize(size, stack) },
      hoverlabel: { font: { size } }
    };
  }

  // Leave room below the layers for the longitude and latitude labels.
  function stackCamera() {
    return compact.matches
      ? { eye: { x: 2.90, y: -3.10, z: 2.35 }, center: { x: 0, y: 0, z: -.27 } }
      : { eye: { x: 2.05, y: -2.18, z: 1.64 }, center: { x: 0, y: 0, z: -.15 } };
  }

  compact.addEventListener("change", () => {
    for (const plot of document.querySelectorAll("#stack-plot, #gnss-stack-plot")) {
      if (plot.clientWidth && plot.layout?.scene) Plotly.relayout(plot, { "scene.camera": stackCamera() });
    }
  });

  // Plotly resizes the plots automatically but does not rescale their fonts.
  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const size = readingSize();
      for (const plot of document.querySelectorAll(".js-plotly-plot")) {
        if (!plot.clientWidth || !plot.layout) continue;
        const fontSize = plotSize(size, plot.layout.scene);
        if (plot.layout.font?.size === fontSize && plot.layout.hoverlabel?.font?.size === size) continue;
        Plotly.relayout(plot, { "font.size": fontSize, "hoverlabel.font.size": size });
      }
    }, 120);
  });

  return { text, stackCamera };
})();
