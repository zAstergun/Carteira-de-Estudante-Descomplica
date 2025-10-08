try {
  // Funções e lógicas que já estavam no arquivo original...
  async function loadScript(src) {
    return new Promise((resolve, reject) => {
      let script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document
      .getElementById("infoForm")
      .addEventListener("submit", async function (event) {
        event.preventDefault();

        // Pega os valores do formulário
        const nome = document.getElementById("nome").value;
        const sobrenome = document.getElementById("sobrenome").value;
        const rg = document.getElementById("rg").value;
        const matricula = document.getElementById("matricula").value;
        const curso = document.getElementById("curso").value; // <<< AGORA PEGA O CURSO DO MENU DE SELEÇÃO
        const dataIngresso = document.getElementById("data-ingresso").value;
        const validade = "Janeiro/2025"; // <<< PONTO DE EDIÇÃO: Você pode mudar a validade aqui

        const fotoInput = document.getElementById("foto");
        const file = fotoInput.files[0];

        if (!file) {
          alert("Por favor, selecione uma foto.");
          return;
        }

        try {
          // Garante que as bibliotecas jsPDF e JsBarcode estão carregadas
          await loadScript("js/jsPdf.js");
          await loadScript("js/jsBarcode.js");

          const reader = new FileReader();

          reader.onload = async function (e) {
            const imgData = e.target.result;

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({
              orientation: "landscape",
              unit: "mm",
              format: [220, 380], // <<< PONTO DE EDIÇÃO: Largura e altura do PDF em milímetros
            });

            const foto = new Image();
            foto.src = imgData;

            foto.onload = async function () {
              const background = new Image();
              background.src = "img/card-background.png"; // <<< PONTO DE EDIÇÃO: Caminho para a imagem de fundo
              const overlayImage = new Image();
              overlayImage.src = "img/descomplicaSimbolo.png"; // <<< PONTO DE EDIÇÃO: Caminho para o logo/símbolo

              background.onload = async function () {
                // Adiciona a imagem de fundo
                doc.addImage(
                  background,
                  "PNG",
                  0,
                  0,
                  doc.internal.pageSize.getWidth(),
                  doc.internal.pageSize.getHeight()
                );

                // <<< PONTO DE EDIÇÃO: Posição (X, Y) e tamanho (Largura, Altura) da foto do aluno
                doc.addImage(imgData, "PNG", 28, 35, 114, 149);

                overlayImage.onload = async function () {
                  // <<< PONTO DE EDIÇÃO: Posição e tamanho do símbolo Descomplica
                  doc.addImage(overlayImage, "PNG", 10, 150, 50, 50);

                  // --- ÁREA DE EDIÇÃO DO DESIGN DOS TEXTOS ---
                  doc.setTextColor(255, 255, 255); // Cor do texto (Branco)

                  doc.setFontSize(30); // Tamanho da fonte para o nome
                  doc.text(`${nome} ${sobrenome}`, 147, 82); // <<< Posição X e Y do nome

                  doc.setFontSize(18); // Tamanho da fonte para os outros textos
                  doc.text(`${curso}`, 147, 65); // <<< Posição X e Y do curso

                  doc.text(`Matrícula: ${matricula}`, 147, 133); // <<< Posição X e Y
                  doc.text(`RG: ${rg}`, 147, 143); // <<< Posição X e Y
                  doc.text(`Ingresso: ${dataIngresso}`, 147, 153); // <<< Posição X e Y
                  doc.text(`Validade: ${validade}`, 147, 163); // <<< Posição X e Y
                  // --- FIM DA ÁREA DE EDIÇÃO DOS TEXTOS ---

                  const canvas = document.createElement("canvas");
                  JsBarcode(canvas, matricula, {
                    format: "CODE128",
                    lineColor: "#ffffff", // <<< Cor do código de barras
                    width: 2, // <<< Largura da barra
                    height: 40, // <<< Altura do código de barras
                    displayValue: false,
                    background: "transparent",
                  });

                  const barcodeData = canvas.toDataURL("image/png");
                  // <<< PONTO DE EDIÇÃO: Posição, tamanho e rotação do código de barras
                  doc.addImage(
                    barcodeData,
                    "PNG",
                    380, // X
                    125, // Y
                    120, // Largura
                    45, // Altura
                    undefined,
                    "S",
                    90 // Rotação
                  );

                  // Salva o PDF
                  doc.save("carteirinha.pdf");
                };
              };
            };
          };

          reader.readAsDataURL(file);
        } catch (error) {
          console.error("Erro ao carregar os scripts:", error);
          alert("Ocorreu um erro ao gerar o PDF. Tente novamente.");
        }
      });
  });

  // Scripts de interação da página (máscara de data e dark mode)
  document
    .getElementById("data-ingresso")
    .addEventListener("input", function (e) {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length > 4) {
        value = value.slice(0, 6);
      }
      if (value.length >= 3) {
        value = value.slice(0, 2) + "/" + value.slice(2);
      }
      e.target.value = value;
    });

  document.getElementById("btnSwitch").addEventListener("click", () => {
    const theme = document.documentElement.getAttribute("data-bs-theme");

    if (theme === "dark") {
      const element = document.querySelector(".fas.fa-adjust.text-white");
      if (element) {
        element.classList.replace("text-white", "text-dark");
      }
      document.body.style.backgroundImage = 'url("img/white.png")'; // Corrigido
      document.querySelector("#container").style.boxShadow =
        "rgba(47, 201, 220, 0.712) 6px 6px 5px";
      document.documentElement.setAttribute("data-bs-theme", "light");
    } else {
      document.documentElement.setAttribute("data-bs-theme", "dark");
      const element = document.querySelector(".fas.fa-adjust.text-dark");
      if (element) {
        element.classList.replace("text-dark", "text-white");
      } else {
        const iconElement = document.querySelector(".fas.fa-adjust");
        iconElement.classList.add("text-white");
      }
      document.body.style.backgroundImage = 'url("img/dark.png")'; // Corrigido
      document.querySelector("#container").style.boxShadow =
        "rgba(0, 232, 143, 0.712) 6px 6px 5px";
    }
  });
} catch (error) {
  console.log(error);
}