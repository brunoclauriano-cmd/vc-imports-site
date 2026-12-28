/* =========================================================
   CONFIGURAÇÃO DO SITE VC IMPORTS
   Edite somente este arquivo para trocar número, textos e motos.
   ========================================================= */
window.VC_CONFIG = {
  // Número do WhatsApp do comercial: 55 + DDD + número, só dígitos.
  whatsapp: "5543999322865",

  nomeLoja: "VC Imports",
  slogan: "Motos elétricas para quem quer rodar no futuro.",
  cidade: "Santo Antônio da Platina - PR",

  // Logo: coloque o arquivo na pasta imagens e informe o caminho.
  // Vazio = mostra o nome da loja em texto.
  logo: "imagens/logo.png",

  // Instagram: só o @ (sem o símbolo). Vazio = esconde o link.
  instagram: "vcimports._",

  // Endereço completo da loja (aparece no rodapé e no mapa).
  endereco: "R. Rui Barbosa, 1410 - Santo Antônio da Platina, PR, 86430-000",
  horario: "",

  // Motos que se alternam na foto grande do topo (nome + modelo, como no catálogo).
  vitrine: ["TANK GT 400 Pró", "Soyan Falcon SY-86", "TANK Geração 2"],

  // Opcional: URL que recebe os leads em JSON (ex.: Google Apps Script,
  // Make, Zapier, RD Station). Deixe "" para não usar.
  webhookLeads: "",

  // Catálogo. "ativo: false" esconde a moto do site sem apagar.
  // "imagens" é a lista de fotos (a primeira aparece no card).
  // "destaques" são os itens que aparecem ao ampliar a foto.
  // Motos sem foto mostram uma imagem provisória.
  motos: [
    {
      nome: "TANK", modelo: "GT 400 Pró", categoria: "Scooter",
      motor: "1000W (pico de 2000W)", autonomia: "Até 100 km", preco: "R$ 12.500,00",
      imagens: ["imagens/tank-gt400-pro-1.jpg", "imagens/tank-gt400-pro-2.jpg", "imagens/tank-gt400-pro-3.jpg", "imagens/tank-gt400-pro-4.jpg", "imagens/tank-gt400-pro-5.jpg", "imagens/tank-gt400-pro-6.jpg"],
      destaques: [
        "Motor de 1000W com pico de 2000W",
        "Bateria de lítio LFP 72V 33Ah",
        "Autonomia de até 100 km",
        "Suporta até 200 kg",
        "Bluetooth",
        "Marcha ré",
        "Pisca-alerta",
        "Alarme e trava nas rodas",
        "Freios a disco",
        "Acompanha baú"
      ]
    },
    {
      nome: "TANK", modelo: "Geração 2", categoria: "Scooter",
      motor: "1000W", preco: "R$ 11.200,00",
      imagens: ["imagens/tank-g2-1.jpg", "imagens/tank-g2-2.jpg", "imagens/tank-g2-3.jpg"],
      destaques: [
        "Faróis atualizados em LED",
        "Suporta até 180 kg",
        "Espaço interno",
        "Marcha ré",
        "Bateria de lítio",
        "Motor de 1000W",
        "Som e proteção lateral",
        "Freios a disco",
        "Trava nas rodas e alarme"
      ]
    },
    {
      nome: "TANK", modelo: "Zub", categoria: "Scooter",
      motor: "1000W", velocidade: "32 km/h", preco: "R$ 11.500,00",
      imagens: ["imagens/tank-zub-1.jpg", "imagens/tank-zub-2.jpg", "imagens/tank-zub-3.jpg", "imagens/tank-zub-4.jpg", "imagens/tank-zub-5.jpg", "imagens/tank-zub-video.mp4"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio 76V 27Ah",
        "Suporta até 150 kg",
        "Velocidade máxima de 32 km/h",
        "Freios a disco",
        "Marcha ré",
        "Piloto automático",
        "Pisca-alerta",
        "Acompanha baú"
      ]
    },
    {
      nome: "Soyan Falcon", modelo: "SY-86", categoria: "Scooter",
      motor: "1000W", autonomia: "72 km", preco: "R$ 10.999,00",
      imagens: ["imagens/falcon-1.jpg", "imagens/falcon-2.jpg", "imagens/falcon-3.jpg"],
      destaques: [
        "Totalmente à prova d'água",
        "Moto super resistente",
        "Bateria de lítio 72V 20Ah",
        "Motor de 1000W",
        "Autonomia de 72 km",
        "Carga para até 220 kg",
        "Freios a disco",
        "Bluetooth e GPS",
        "Relógio eletrônico",
        "Marcha ré",
        "Faróis em LED",
        "Com baú",
        "Garantia de 1 ano no motor e na bateria",
        "Cores: prata, preto, verde e cinza"
      ]
    },
    {
      nome: "Panda", modelo: "A4", categoria: "Scooter",
      motor: "1000W", autonomia: "45 a 55 km", preco: "R$ 8.999,00",
      imagens: ["imagens/panda-a4-1.jpg", "imagens/panda-a4-2.jpg", "imagens/panda-a4-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 60V 24Ah",
        "Autonomia de 45 a 55 km",
        "Carga máxima de 180 kg",
        "Recarga em 7 a 8 horas",
        "Conexão Bluetooth",
        "Marcha ré",
        "Piloto automático",
        "Pisca-alerta"
      ]
    },
    {
      ativo: false, nome: "Quadriciclo", modelo: "", categoria: "Quadriciclo",
      motor: "1000W", autonomia: "50 km", velocidade: "32 km/h", preco: "R$ 12.900,00",
      imagens: ["imagens/quadriciclo-1.jpg", "imagens/quadriciclo-2.jpg", "imagens/quadriciclo-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Autonomia de 50 km",
        "Velocidade máxima de 32 km/h",
        "Suporta até 200 kg",
        "Recarga em 6 a 8 horas",
        "Compartimento sob o assento e baú traseiro",
        "Marcha ré",
        "Alavanca de freio de mão"
      ]
    },
    {
      nome: "Panda", modelo: "WD4", categoria: "Scooter",
      motor: "1000W", autonomia: "45 a 55 km", preco: "R$ 7.999,00",
      imagens: ["imagens/panda-wd4-1.jpg", "imagens/panda-wd4-2.jpg", "imagens/panda-wd4-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 60V 24Ah",
        "Autonomia de 45 a 55 km",
        "Suporta até 180 kg",
        "Bluetooth",
        "Marcha ré",
        "Cartão NFC",
        "Alarme e trava nas rodas"
      ]
    },
    {
      nome: "Irun", modelo: "S12", categoria: "Scooter",
      motor: "1000W", autonomia: "75 km", velocidade: "32 km/h", preco: "R$ 8.800,00",
      imagens: ["imagens/irun-s12-1.jpg"],
      destaques: [
        "Motor de 1000W com torque de 125 N.m",
        "Bateria de lítio removível 60V 24Ah",
        "Autonomia de 75 km",
        "Recarga em 5 horas",
        "Velocidade máxima de 32 km/h",
        "Piloto automático",
        "Bluetooth",
        "Marcha ré",
        "Pisca-alerta",
        "Suporta até 180 kg"
      ]
    },
    {
      nome: "Irun", modelo: "S13", categoria: "Scooter",
      motor: "1000W", autonomia: "75 km", preco: "R$ 9.500,00",
      imagens: ["imagens/irun-s13-1.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 60V 24Ah",
        "Autonomia de 75 km",
        "Recarga em 5 horas",
        "Suporta até 180 kg",
        "Bluetooth",
        "Marcha ré",
        "Piloto automático",
        "Cartão NFC",
        "Alarme e trava nas rodas"
      ]
    },
    {
      nome: "Triciclo Soyan", modelo: "SY X4", categoria: "Triciclo",
      motor: "1000W", velocidade: "32 km/h", preco: "R$ 9.999,00",
      imagens: ["imagens/triciclo-soyan-x4-1.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 64V 23Ah",
        "Carregador bivolt",
        "Farol LED de alta luminosidade",
        "Freio a disco hidráulico dianteiro",
        "Freio no pé",
        "Velocidade máxima de 32 km/h",
        "Alto-falante Bluetooth integrado",
        "Resistente à chuva",
        "Marcha ré",
        "Baú traseiro integrado",
        "Porta USB para carregar o celular"
      ]
    },
    {
      nome: "Triciclo", modelo: "Bolin", categoria: "Triciclo",
      motor: "800W", velocidade: "32 km/h", preco: "R$ 8.490,00",
      imagens: ["imagens/triciclo-bolin-1.jpg", "imagens/triciclo-bolin-2.jpg", "imagens/triciclo-bolin-3.jpg"],
      destaques: [
        "Motor de 800W",
        "Bateria 48V 18Ah",
        "Velocidade máxima de 32 km/h",
        "Recarga em 5 a 8 horas",
        "Suporta até 180 kg",
        "Compartimento interno e baú",
        "Marcha ré",
        "Freio no pé e freio de mão"
      ]
    },
    {
      ativo: false, nome: "JCL", modelo: "Biz", categoria: "Scooter",
      motor: "1000W", velocidade: "32 km/h", preco: "R$ 8.990,00",
      imagens: ["imagens/jcl-biz-1.jpg", "imagens/jcl-biz-2.jpg", "imagens/jcl-biz-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 60V/72V 32Ah",
        "Velocidade máxima de 32 km/h",
        "Suporta até 150 kg",
        "Recarga em 4 a 6 horas",
        "Amortecedor duplo",
        "Freios a disco dianteiro e traseiro",
        "Piloto automático",
        "Faróis em LED",
        "Pisca-alerta",
        "Baú traseiro",
        "Cores: preto e branco"
      ]
    },
    {
      ativo: false, nome: "Savage", modelo: "Veloster", categoria: "Scooter",
      motor: "1000W", autonomia: "50 a 70 km", velocidade: "32 km/h", preco: "R$ 12.490,00",
      imagens: ["imagens/savage-veloster-1.jpg", "imagens/savage-veloster-2.jpg", "imagens/savage-veloster-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 60V 24Ah",
        "Autonomia de 50 a 70 km (depende da carga e do relevo)",
        "Velocidade máxima de 32 km/h",
        "Recarga em 4 a 8 horas",
        "Carga máxima de 170 kg",
        "Freios a disco dianteiro e traseiro",
        "Piloto automático",
        "Marcha ré",
        "Suporte para celular",
        "Cores: preto com azul e vermelho"
      ]
    },
    {
      nome: "46", modelo: "Racing", categoria: "Scooter",
      motor: "1000W", autonomia: "40 a 60 km", velocidade: "32 km/h", preco: "R$ 11.900,00",
      imagens: ["imagens/46-racing-1.jpg", "imagens/46-racing-2.jpg", "imagens/46-racing-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível 60V 12Ah",
        "Autonomia de 40 a 60 km (conforme o modo de uso)",
        "Velocidade máxima de 32 km/h",
        "Recarga em 6 a 8 horas",
        "Capacidade para 180 kg",
        "Freios a disco",
        "Alarme e Bluetooth",
        "Iluminação em LED"
      ]
    },
    {
      ativo: false, nome: "Yoyo", modelo: "Racing Sport", categoria: "Scooter",
      motor: "1000W", autonomia: "45 a 50 km", velocidade: "32 km/h", preco: "R$ 6.900,00",
      imagens: ["imagens/yoyo-racing-sport-1.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio",
        "Velocidade máxima de 32 km/h",
        "Autonomia de 45 a 50 km (depende do modo de uso e do percurso)",
        "Suporta até 150 kg",
        "Faróis em LED",
        "Freios a disco",
        "Amortecedores traseiros"
      ]
    },
    {
      nome: "Foston", modelo: "X15", categoria: "Scooter",
      motor: "1000W", velocidade: "32 km/h", preco: "R$ 5.499,00",
      imagens: ["imagens/foston-x15-1.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio removível",
        "Velocidade máxima de 32 km/h",
        "Suporta até 140 kg",
        "Cartão NFC",
        "Trava e alarme nas rodas",
        "Cores: cinza, azul, preto e branco"
      ]
    },
    {
      nome: "Zub", modelo: "Paris", categoria: "Retrô",
      motor: "1000W", autonomia: "50 a 60 km", velocidade: "32 km/h", preco: "R$ 8.499,00",
      imagens: ["imagens/zub-paris-1.jpg"],
      destaques: [
        "Motor de 1000W",
        "Velocidade máxima de 32 km/h",
        "Autonomia de 50 a 60 km (depende do modo de uso e do percurso)",
        "Capacidade para até 150 kg",
        "Recarga em 5 horas",
        "Carrega em tomada 110V ou 220V",
        "Cores: verde, laranja, vermelho e rosa"
      ]
    },
    {
      ativo: false, nome: "Foston", modelo: "X24 Max", categoria: "Scooter",
      motor: "1000W", autonomia: "50 km", preco: "R$ 6.200,00",
      imagens: ["imagens/foston-x24-max-1.jpg", "imagens/foston-x24-max-2.jpg", "imagens/foston-x24-max-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio",
        "Autonomia de 50 km",
        "Capacidade para até 140 kg",
        "Dois assentos e encosto",
        "LED nas laterais",
        "Alarme e trava nas rodas"
      ]
    },
    {
      ativo: false, nome: "M6", modelo: "", categoria: "Scooter",
      motor: "1000W", autonomia: "40 a 45 km", preco: "R$ 10.900,00",
      imagens: ["imagens/m6-1.jpg", "imagens/m6-2.jpg", "imagens/m6-3.jpg"],
      destaques: [
        "Motor de 1000W",
        "Bateria de lítio",
        "Autonomia de 40 a 45 km",
        "Capacidade para até 180 kg",
        "Freios a disco",
        "Pisca-alerta",
        "Grade de proteção lateral",
        "Suporte para adaptar baú",
        "Garantia de 1 ano no motor e na bateria",
        "Cores: cinza e preto carbono"
      ]
    },
    {
      nome: "M16", modelo: "", categoria: "Scooter",
      autonomia: "40 a 45 km", velocidade: "32 km/h", preco: "R$ 9.999,00",
      imagens: ["imagens/m16-1.jpg", "imagens/m16-2.jpg", "imagens/m16-3.jpg"],
      destaques: [
        "Bateria de lítio 60V 36Ah",
        "Autonomia de 40 a 45 km",
        "Velocidade máxima de 32 km/h",
        "Suporta até 180 kg",
        "Faróis em LED",
        "Freios a disco",
        "Trava nas rodas e alarme",
        "Suporte para adaptar baú"
      ]
    },
    {
      ativo: false, nome: "Tuc Tuc", modelo: "", categoria: "Triciclo",
      autonomia: "45 a 50 km", velocidade: "32 km/h", preco: "R$ 13.000,00",
      imagens: ["imagens/tuc-tuc-1.jpg", "imagens/tuc-tuc-2.jpg", "imagens/tuc-tuc-3.jpg"],
      destaques: [
        "Cobertura com para-brisa e limpador",
        "Leva 3 pessoas: 2 adultos e 1 criança",
        "Suporta até 200 kg",
        "Bateria de lítio",
        "Autonomia de 45 a 50 km",
        "Velocidade máxima de 32 km/h",
        "Marcha ré",
        "Faróis em LED",
        "Baú",
        "Cores: vinho com creme e amarelo com creme"
      ]
    }
  ]
};
