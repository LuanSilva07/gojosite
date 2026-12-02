/* =====================================================
   SCRIPT.JS - Site do Satoru Gojo
   Este arquivo roda em TODAS as páginas.
   Por isso, antes de usar um elemento, conferimos se ele existe
   (cada página tem elementos diferentes).
   ===================================================== */

/* ---------- 1. COOKIES ----------
   Um cookie é um texto guardado no navegador: "nome=valor". */

// Cria (ou atualiza) um cookie que dura "dias" dias
function salvarCookie(nome, valor, dias) {
  const data = new Date();
  data.setTime(data.getTime() + dias * 24 * 60 * 60 * 1000); // dias -> milissegundos
  document.cookie = nome + "=" + valor + "; expires=" + data.toUTCString() + "; path=/; SameSite=Lax";
}

// Lê o valor de um cookie. Se não existir, devolve null
function lerCookie(nome) {
  const lista = document.cookie.split("; "); // ["a=1", "b=2"]
  for (const item of lista) {
    const partes = item.split("=");
    if (partes[0] === nome) {
      return partes[1];
    }
  }
  return null;
}

/* ---------- 2. TEMA CLARO / ESCURO ---------- */
const html = document.documentElement; // a tag <html>
const btnTema = document.getElementById("btnTema");

// Troca o atributo data-theme (o CSS faz o resto das cores)
function aplicarTema(tema) {
  html.setAttribute("data-theme", tema);
}

// Ao abrir a página: se o visitante aceitou cookies e já escolheu um tema, usa ele
if (lerCookie("cookies") === "aceito" && lerCookie("tema")) {
  aplicarTema(lerCookie("tema"));
}

btnTema.addEventListener("click", function () {
  const atual = html.getAttribute("data-theme");
  const novo = atual === "escuro" ? "claro" : "escuro";
  aplicarTema(novo);

  // Só guarda a escolha se a pessoa aceitou os cookies
  if (lerCookie("cookies") === "aceito") {
    salvarCookie("tema", novo, 365);
  }
});

/* ---------- 3. BANNER DE COOKIES ---------- */
const bannerCookies = document.getElementById("cookies");

// Se ainda não respondeu, mostra o banner
if (lerCookie("cookies") === null) {
  bannerCookies.hidden = false;
}

document.getElementById("aceitar").addEventListener("click", function () {
  salvarCookie("cookies", "aceito", 365);
  salvarCookie("tema", html.getAttribute("data-theme"), 365); // guarda o tema atual
  bannerCookies.hidden = true;
});

document.getElementById("recusar").addEventListener("click", function () {
  salvarCookie("cookies", "recusado", 365); // lembra que ele recusou, para não perguntar de novo
  bannerCookies.hidden = true;
});

/* ---------- 4. MENU HAMBÚRGUER ---------- */
const btnMenu = document.getElementById("btnMenu");
const menu = document.getElementById("menu");

btnMenu.addEventListener("click", function () {
  // toggle: se a classe existe, tira; se não existe, coloca
  const aberto = menu.classList.toggle("aberto");
  btnMenu.classList.toggle("aberto");
  btnMenu.setAttribute("aria-expanded", aberto); // avisa leitores de tela
});

/* ---------- 5. AOS (animações ao rolar) ---------- */
// Respeita quem pediu menos animações no sistema
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

AOS.init({
  duration: 800,         // duração em ms
  once: true,            // anima só na primeira vez
  offset: 80,            // começa 80px antes do elemento aparecer
  disable: reduzirMovimento
});

/* ---------- 5.1 OLHO QUE SEGUE O MOUSE (só existe na página inicial) ---------- */
const olhoSvg = document.getElementById("olhoSvg");
const iris = document.getElementById("iris");

if (olhoSvg && !reduzirMovimento) {
  // mousemove: dispara toda vez que o mouse se mexe
  document.addEventListener("mousemove", function (evento) {
    // Posição e tamanho do olho na tela
    const caixa = olhoSvg.getBoundingClientRect();
    const centroX = caixa.left + caixa.width / 2;
    const centroY = caixa.top + caixa.height / 2;

    // Distância do mouse até o centro do olho
    const dx = evento.clientX - centroX;
    const dy = evento.clientY - centroY;
    const distancia = Math.hypot(dx, dy) || 1; // hypot = hipotenusa (evita dividir por 0)

    const maximo = 22;                              // até onde a íris pode andar
    const forca = Math.min(distancia / 300, 1);     // perto do olho, anda menos

    const x = (dx / distancia) * maximo * forca;
    const y = (dy / distancia) * maximo * forca * 0.5; // o olho é achatado, então andamos menos na vertical

    iris.style.transform = "translate(" + x + "px, " + y + "px)";
  });
}

/* ---------- 6. DEMO DO ROXO (só existe na página inicial) ---------- */
const btnRoxo = document.getElementById("btnRoxo");

if (btnRoxo) {
  const palco = document.getElementById("palco");

  btnRoxo.addEventListener("click", function () {
    const juntou = palco.classList.toggle("juntou");
    btnRoxo.textContent = juntou ? "Separar de novo" : "Juntar Azul + Vermelho";
  });
}


/* ---------- 6.1 CARROSSEL (só existe na página inicial) ---------- */
const trilho = document.getElementById("trilho");

if (trilho) {
  const total = trilho.children.length;            // quantos slides existem
  const pontos = document.getElementById("pontos");
  const carrossel = document.getElementById("carrossel");
  let atual = 0;                                    // índice do slide visível (0 = primeiro)
  let timer;                                        // guarda o "relógio" da troca automática

  // Cria uma bolinha para cada slide
  for (let i = 0; i < total; i++) {
    const bolinha = document.createElement("button");
    bolinha.className = "ponto";
    bolinha.setAttribute("aria-label", "Ir para a imagem " + (i + 1));
    bolinha.addEventListener("click", function () {
      irPara(i);
      reiniciarAutoplay();
    });
    pontos.appendChild(bolinha);
  }

  // Mostra o slide número n
  function irPara(n) {
    atual = (n + total) % total;   // o % faz voltar ao início depois do último (e ao fim antes do primeiro)
    trilho.style.transform = "translateX(-" + atual * 100 + "%)";

    // Marca só a bolinha atual como "ativo"
    const bolinhas = pontos.children;
    for (let i = 0; i < bolinhas.length; i++) {
      bolinhas[i].classList.toggle("ativo", i === atual);
    }
  }

  // Setas
  document.getElementById("proximo").addEventListener("click", function () {
    irPara(atual + 1);
    reiniciarAutoplay();
  });
  document.getElementById("anterior").addEventListener("click", function () {
    irPara(atual - 1);
    reiniciarAutoplay();
  });

  // Troca automática a cada 5 segundos
  function iniciarAutoplay() {
    if (reduzirMovimento) return;  // quem pediu menos animação não recebe troca automática
    timer = setInterval(function () {
      irPara(atual + 1);
    }, 5000);
  }
  function pararAutoplay() {
    clearInterval(timer);
  }
  function reiniciarAutoplay() {
    pararAutoplay();
    iniciarAutoplay();
  }

  // Pausa quando o mouse está em cima ou o foco está dentro do carrossel
  carrossel.addEventListener("mouseenter", pararAutoplay);
  carrossel.addEventListener("mouseleave", iniciarAutoplay);
  carrossel.addEventListener("focusin", pararAutoplay);
  carrossel.addEventListener("focusout", iniciarAutoplay);

  // Arrastar o dedo no celular
  let inicioX = 0;
  carrossel.addEventListener("touchstart", function (e) {
    inicioX = e.touches[0].clientX;
  });
  carrossel.addEventListener("touchend", function (e) {
    const diferenca = e.changedTouches[0].clientX - inicioX;
    if (diferenca < -50) { irPara(atual + 1); }   // arrastou para a esquerda → próximo
    if (diferenca > 50)  { irPara(atual - 1); }   // arrastou para a direita → anterior
    reiniciarAutoplay();
  });

  // Começa no primeiro slide
  irPara(0);
  iniciarAutoplay();
}




/* ---------- 7. FORMULÁRIO DE CONTATO (só existe em contato.html) ---------- */
const formulario = document.getElementById("formulario");

if (formulario) {
  // Mostra uma mensagem de erro embaixo do campo
  function mostrarErro(campo, texto) {
    document.getElementById("erro-" + campo).textContent = texto;
  }

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // impede a página de recarregar

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const assunto = document.getElementById("assunto").value;
    const mensagem = document.getElementById("mensagem").value.trim();
    let valido = true;

    // Limpa mensagens antigas
    mostrarErro("nome", "");
    mostrarErro("email", "");
    mostrarErro("assunto", "");
    mostrarErro("mensagem", "");
    document.getElementById("sucesso").textContent = "";

    if (nome.length < 2) {
      mostrarErro("nome", "Digite seu nome (mínimo 2 letras).");
      valido = false;
    }
    // Confere se tem algo@algo.algo
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      mostrarErro("email", "Digite um e-mail válido, como voce@email.com.");
      valido = false;
    }
    if (assunto === "") {
      mostrarErro("assunto", "Escolha um assunto.");
      valido = false;
    }
    if (mensagem.length < 10) {
      mostrarErro("mensagem", "A mensagem precisa ter pelo menos 10 caracteres.");
      valido = false;
    }

    if (valido) {
      // Aqui não existe servidor: é só uma simulação
      document.getElementById("sucesso").textContent = "Mensagem enviada, " + nome + "! Obrigado pelo contato.";
      formulario.reset();
    }
  });
}
