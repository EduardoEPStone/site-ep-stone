// Catálogo EP Stone. Para trocar uma imagem, substitua o arquivo em img/pedras/ mantendo o nome,
// ou mude o campo "img". "foto: true" = foto real da chapa; false = imagem ilustrativa provisória.
window.EP = {
  whatsapp: [
    { label: 'Comercial 1', fone: '(28) 99975-1330', wa: '5528999751330' },
    { label: 'Comercial 2', fone: '(28) 99273-6064', wa: '5528992736064' }
  ],
  // Formulário de orçamento: índice do WhatsApp que abre (1 = Comercial 2) e
  // URL do script que manda o pedido por e-mail (integracoes/formulario-email.gs).
  formularioWhats: 1,
  formulario: 'https://script.google.com/macros/s/AKfycbwgrnUOYQP8IsQoxtbKWtoq3fvH-bt0wDbmHmdzxlZilDI5LvdKxjNb8_775-crK2dozQ/exec',
  instagram: 'epstone.oficial',
  endereco: 'Rua Andrelina Pereira Negrelli, 73 · IBC · Cachoeiro de Itapemirim/ES',
  cnpj: '55.858.052/0001-95',
  linhas: [
    { id: 'basica', nome: 'Básicos', sub: 'Granitos e mármore de linha', texto: 'Granitos nacionais de alta resistência e ótimo custo para cozinhas, lavanderias e áreas externas, além do mármore Bege Bahia.' },
    { id: 'laminas', nome: 'Lâminas', sub: 'Ultracompactas', texto: 'Superfícies de grande formato, finas e leves, com baixíssima absorção. Ideais para painéis e revestimentos.' },
    { id: 'quartzo', nome: 'Quartzo', sub: 'Superfícies de quartzo', texto: 'Cor uniforme, não poroso e fácil de limpar. Constância de tonalidade de chapa para chapa.' },
    { id: 'exoticos', nome: 'Exóticos', sub: 'Quartzitos e mármores', texto: 'Pedras raras de desenho marcante, para ilhas, painéis e peças que viram assunto.' }
  ],
  pedras: [
    // Lâminas (fotos reais do catálogo EP Stone)
    { id: 'calacatta-statuario', nome: 'Statuario', destaque: 'Polido', linha: 'laminas', tipo: 'Lâmina ultracompacta', foto: true, acab: ['Polido'], esp: '6 mm · 12 mm', medida: '3,20 × 1,60 m', tons: ['branco'], desc: 'Fundo branco luminoso com veios cinza marcantes, o clássico mármore italiano em superfície ultracompacta.' },
    { id: 'pure-white', nome: 'PURE White', destaque: 'Polido / Acetinado', linha: 'laminas', tipo: 'Lâmina ultracompacta', foto: true, acab: ['Polido', 'Acetinado'], esp: '6 mm · 12 mm', medida: '3,20 × 1,60 m', tons: ['branco'], desc: 'Branco puro e uniforme, sem desenho. Para projetos minimalistas e ambientes que pedem luz.' },
    { id: 'pure-gray', nome: 'PURE Gray', destaque: 'Texturizado', linha: 'laminas', tipo: 'Lâmina ultracompacta', foto: true, acab: ['Texturizado'], esp: '6 mm · 12 mm', medida: '3,20 × 1,60 m', tons: ['cinza'], desc: 'Cinza médio de cor sólida e toque texturizado, com visual contemporâneo de concreto.' },
    { id: 'mont-blanc', nome: 'Mont Blanc', destaque: 'Texturizado', linha: 'laminas', tipo: 'Lâmina ultracompacta', foto: true, acab: ['Texturizado'], esp: '6 mm · 12 mm', medida: '3,20 × 1,60 m', tons: ['cinza', 'branco'], desc: 'Fundo gelo com veios lineares em cinza, inspirado no quartzito. Elegante em painéis de grande formato.' },
    // Básicos (granitos e o mármore Bege Bahia)
    { id: 'branco-dallas', nome: 'Branco Dallas', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Flameado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['branco', 'preto'], desc: 'Fundo branco com cristais pretos bem definidos. Contraste forte e grande resistência.' },
    { id: 'branco-siena', nome: 'Branco Siena', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['branco'], desc: 'Fundo claro e uniforme com grão fino. Valoriza bancadas, ilhas e cozinhas iluminadas.' },
    { id: 'branco-itaunas', nome: 'Branco Itaúnas', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['branco', 'bege'], desc: 'Branco com pontos bege e cinza suaves, um dos granitos claros mais versáteis do Espírito Santo.' },
    { id: 'cinza-castelo', nome: 'Cinza Castelo', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Flameado', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['cinza'], desc: 'Cinza claro de grão médio e aparência homogênea. Coringa para bancadas, pisos e escadas.' },
    { id: 'cinza-corumba', nome: 'Cinza Corumbá', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Flameado', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['cinza'], desc: 'Cinza médio de grão regular. Muito usado em pisos, escadas e bancadas de uso intenso.' },
    { id: 'ocre-itabira', nome: 'Ocre Itabira', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['bege', 'amarelo'], desc: 'Tom ocre dourado com grão marcante. Traz calor para cozinhas e áreas gourmet.' },
    { id: 'amarelo-ornamental', nome: 'Amarelo Ornamental', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['bege', 'amarelo'], desc: 'Tom dourado quente com pontos escuros. Aconchegante em cozinhas e áreas gourmet.' },
    { id: 'preto-sao-gabriel', nome: 'Preto São Gabriel', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Escovado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['preto'], desc: 'Preto profundo com brilho intenso. Sofisticado em bancadas, lavabos e soleiras.' },
    { id: 'preto-via-lactea', nome: 'Preto Via Láctea', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Escovado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['preto', 'branco'], desc: 'Fundo preto com manchas e veios brancos que lembram uma galáxia. Impacto em ilhas e lavabos.' },
    { id: 'verde-perola', nome: 'Verde Pérola', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['verde'], desc: 'Verde acinzentado com cristais de brilho perolado. Elegante e muito resistente.' },
    { id: 'verde-ubatuba', nome: 'Verde Labrador / Ubatuba', destaque: 'Polido', linha: 'basica', tipo: 'Granito', foto: false, acab: ['Polido'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['verde', 'preto'], desc: 'Verde escuro quase preto, com cristais esverdeados. Clássico resistente para cozinhas.' },
    { id: 'bege-bahia', nome: 'Bege Bahia', destaque: 'Polido', linha: 'basica', tipo: 'Mármore', foto: false, acab: ['Polido', 'Levigado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['bege'], desc: 'Bege claro e uniforme, de visual suave. Combina com marcenaria em madeira e ambientes neutros.' },
    // Quartzo
    { id: 'quartzo-branco-zeus', nome: 'Branco Zeus', destaque: 'Quartzo', linha: 'quartzo', tipo: 'Quartzo', foto: false, acab: ['Polido'], esp: '2 cm', medida: '3,05 × 1,45 m', tons: ['branco'], desc: 'Branco absoluto, sem desenho. Para cozinhas minimalistas e bancadas que pedem luz.' },
    { id: 'quartzo-branco-stellar', nome: 'Branco Estelar', destaque: 'Quartzo', linha: 'quartzo', tipo: 'Quartzo', foto: false, acab: ['Polido'], esp: '2 cm', medida: '3,05 × 1,45 m', tons: ['branco'], desc: 'Branco com microbrilhos. Não poroso e de cor constante, perfeito para cozinhas modernas.' },
    { id: 'quartzo-cinza-kensho', nome: 'Cinza Kensho', destaque: 'Quartzo', linha: 'quartzo', tipo: 'Quartzo', foto: false, acab: ['Polido'], esp: '2 cm', medida: '3,05 × 1,45 m', tons: ['cinza'], desc: 'Cinza uniforme de visual contemporâneo. Combina com metais escuros e marcenaria clara.' },
    { id: 'quartzo-calacatta', nome: 'Calacatta', destaque: 'Quartzo', linha: 'quartzo', tipo: 'Quartzo', foto: false, acab: ['Polido'], esp: '2 cm', medida: '3,05 × 1,45 m', tons: ['branco', 'cinza'], desc: 'Veios cinza sobre fundo branco, o desenho do mármore com a praticidade do quartzo.' },
    // Exóticos
    { id: 'bianco-superiore', nome: 'Bianco Superiore', destaque: 'Quartzito', linha: 'exoticos', tipo: 'Quartzito', foto: false, acab: ['Polido', 'Escovado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['branco', 'cinza'], desc: 'Fundo branco com veios cinza lineares e delicados. Luminoso em bancadas e painéis.' },
    { id: 'perla-venata', nome: 'Perla Venata', destaque: 'Quartzito', linha: 'exoticos', tipo: 'Quartzito', foto: false, acab: ['Polido', 'Escovado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['cinza', 'branco'], desc: 'Cinza perolado com veios finos. Sóbrio e luminoso em bancadas e painéis.' },
    { id: 'branco-parana', nome: 'Branco Paraná', destaque: 'Mármore dolomítico', linha: 'exoticos', tipo: 'Mármore dolomítico', foto: false, acab: ['Polido', 'Escovado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['branco', 'cinza'], desc: 'Fundo branco com ondas e veios em cinza escuro. Movimento elegante para painéis e bancadas.' },
    { id: 'macchia-oro', nome: 'Macchia Oro', destaque: 'Mármore dolomítico', linha: 'exoticos', tipo: 'Mármore dolomítico', foto: false, acab: ['Polido', 'Escovado'], esp: '2 cm · 3 cm', medida: '3,00 × 1,90 m', tons: ['bege', 'amarelo'], desc: 'Tons de ouro, caramelo e creme em movimento. Aquece áreas gourmet e lavabos.' },
  ]
};
