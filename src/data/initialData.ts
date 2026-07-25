import { Lead, MessageTemplate } from '../types';

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Clínica Odontológica Dra. Camila Silva',
    category: 'Dentista / Odontologia',
    phone: '+55 11 98765-4321',
    rawPhone: '5511987654321',
    address: 'Av. Paulista, 1500 - Bela Vista, São Paulo - SP',
    city: 'São Paulo',
    state: 'SP',
    rating: 4.9,
    reviewCount: 142,
    website: 'https://dracamilasilva.com.br',
    hasWebsite: true,
    mapUrl: 'https://maps.google.com/?q=Clinica+Odontologica+Camila+Silva',
    status: 'novo',
    notes: 'Excelente nota no Maps. Clínica premium na Paulista.',
    capturedAt: '2026-07-25T08:30:00Z',
    tags: ['Google Maps', 'Odonto', 'São Paulo']
  },
  {
    id: 'lead-2',
    name: 'Barbearia Mestre Navalha',
    category: 'Barbearia / Estética Masculina',
    phone: '+55 11 97123-8899',
    rawPhone: '5511971238899',
    address: 'Rua Augusta, 890 - Consolação, São Paulo - SP',
    city: 'São Paulo',
    state: 'SP',
    rating: 4.7,
    reviewCount: 98,
    website: '',
    hasWebsite: false,
    mapUrl: 'https://maps.google.com/?q=Barbearia+Mestre+Navalha',
    status: 'novo',
    notes: 'Sem site cadastrado! Ótima oportunidade para oferecer página de agendamento online.',
    capturedAt: '2026-07-25T09:15:00Z',
    tags: ['Sem Site', 'Barbearia', 'Lead Quente']
  },
  {
    id: 'lead-3',
    name: 'Auto Elétrica e Mecânica Giro Certo',
    category: 'Oficina Mecânica',
    phone: '+55 41 99887-1122',
    rawPhone: '5541998871122',
    address: 'Av. Marechal Floriano Peixoto, 3400 - Parolin, Curitiba - PR',
    city: 'Curitiba',
    state: 'PR',
    rating: 4.5,
    reviewCount: 67,
    website: '',
    hasWebsite: false,
    mapUrl: 'https://maps.google.com/?q=Auto+Eletrica+Giro+Certo',
    status: 'contactado',
    notes: 'Mensagem inicial enviada via WhatsApp em 25/07. Aguardando retorno do dono (Sr. Carlos).',
    capturedAt: '2026-07-24T14:20:00Z',
    lastContactedAt: '2026-07-25T10:00:00Z',
    tags: ['Curitiba', 'Oficina', 'Sem Site']
  },
  {
    id: 'lead-4',
    name: 'Restaurante Sabor & Arte Gourmet',
    category: 'Restaurante / Gastronomia',
    phone: '+55 21 98112-3344',
    rawPhone: '5521981123344',
    address: 'Rua Visconde de Pirajá, 414 - Ipanema, Rio de Janeiro - RJ',
    city: 'Rio de Janeiro',
    state: 'RJ',
    rating: 4.8,
    reviewCount: 310,
    website: 'https://saboreartegourmet.com.br',
    hasWebsite: true,
    mapUrl: 'https://maps.google.com/?q=Restaurante+Sabor+Arte+Ipanema',
    status: 'em_negociacao',
    notes: 'Interessado em sistema de atendimento automático para pedidos via WhatsApp.',
    capturedAt: '2026-07-23T11:00:00Z',
    lastContactedAt: '2026-07-24T16:30:00Z',
    tags: ['Rio de Janeiro', 'Gastronomia', 'Automação']
  },
  {
    id: 'lead-5',
    name: 'Pet Shop Bicho Mimado',
    category: 'Pet Shop / Veterinária',
    phone: '+55 31 99654-7788',
    rawPhone: '5531996547788',
    address: 'Av. Getúlio Vargas, 1200 - Savassi, Belo Horizonte - MG',
    city: 'Belo Horizonte',
    state: 'MG',
    rating: 4.6,
    reviewCount: 84,
    website: '',
    hasWebsite: false,
    mapUrl: 'https://maps.google.com/?q=Pet+Shop+Bicho+Mimado',
    status: 'fechado',
    notes: 'Fechou pacote mensal de Gestão de Tráfego Pago + Cardápio Digital WhatsApp.',
    capturedAt: '2026-07-20T10:00:00Z',
    lastContactedAt: '2026-07-22T14:00:00Z',
    tags: ['BH', 'Pet Shop', 'Cliente Fechado']
  },
  {
    id: 'lead-6',
    name: 'Studio de Pilotagem & Pilates Vita',
    category: 'Academia / Pilates / Saúde',
    phone: '+55 19 98321-4455',
    rawPhone: '5519983214455',
    address: 'Rua Coronel Quirino, 620 - Cambuí, Campinas - SP',
    city: 'Campinas',
    state: 'SP',
    rating: 5.0,
    reviewCount: 53,
    website: '',
    hasWebsite: false,
    mapUrl: 'https://maps.google.com/?q=Studio+Pilates+Vita+Campinas',
    status: 'novo',
    notes: 'Avaliação perfeita (5.0). Sem site. Ótimo pitch para captação de alunas.',
    capturedAt: '2026-07-25T07:45:00Z',
    tags: ['Campinas', 'Pilates', 'Sem Site']
  },
  {
    id: 'lead-7',
    name: 'Escritório de Contabilidade Alfa',
    category: 'Contabilidade & Finanças',
    phone: '+55 41 3322-1100',
    rawPhone: '554133221100',
    address: 'Rua XV de Novembro, 1050 - Centro, Curitiba - PR',
    city: 'Curitiba',
    state: 'PR',
    rating: 4.2,
    reviewCount: 29,
    website: 'https://alfacontabilidade.com.br',
    hasWebsite: true,
    mapUrl: 'https://maps.google.com/?q=Alfa+Contabilidade+Curitiba',
    status: 'nao_qualificado',
    notes: 'Número fixo corporativo, preferem contato via e-mail formal.',
    capturedAt: '2026-07-21T15:10:00Z',
    tags: ['Curitiba', 'Fixo', 'Corporativo']
  }
];

export const INITIAL_TEMPLATES: MessageTemplate[] = [
  {
    id: 'tpl-1',
    title: 'Pitch: Criação de Site / Presença Digital (Para quem não tem site)',
    category: 'Venda de Sites',
    content: `Olá, tudo bem? Acompanho o trabalho do {{nome}} no Google Maps e notei que vocês têm ótimas avaliações (nota {{nota}} ⭐ com {{avaliacoes}} avaliações!).

Reparei que você ainda não possui um site oficial vinculado no Google. Você sabia que empresas com site próprio em {{cidade}} chegam a receber até 3x mais contatos no WhatsApp?

Desenvolvemos páginas de alta conversão rápidas e modernas para a área de {{categoria}}. Podemos conversar sem compromisso para eu te mostrar como fica?`,
    isDefault: true
  },
  {
    id: 'tpl-2',
    title: 'Pitch: Automação de Atendimento WhatsApp & Chatbot',
    category: 'Automação WhatsApp',
    content: `Olá equipe do {{nome}}! Tudo bem por aí?

Vi a ficha de vocês no Google Maps em {{cidade}}. Com {{avaliacoes}} avaliações positivas, imagino que recebam muitas mensagens diariamente pedindo informações e orçamentos no WhatsApp.

Implementamos um robô inteligente no WhatsApp que responde dúvidas frequentes instantaneamente, envia tabela de preços e faz agendamentos automáticos mesmo fora do horário de expediente.

Gostaria de ver uma demonstração de 1 minuto em vídeo sem compromisso?`,
    isDefault: false
  },
  {
    id: 'tpl-3',
    title: 'Pitch: Gestão de Tráfego Pago no Google Maps (Aparecer no Topo)',
    category: 'Tráfego Pago',
    content: `Olá! Sou especialista em anúncios locais no Google.

Pesquisando por {{categoria}} em {{cidade}}, vi o perfil do {{nome}}. Vocês já têm uma nota excelente ({{nota}} estrelas), mas seus concorrentes estão pagando para aparecer acima de vocês nos resultados de busca do Google.

Consigo colocar a sua empresa nas primeiras posições do Maps e da busca do Google em menos de 48h para atrair clientes prontos para comprar.

Posso te enviar uma análise gratuita da concorrência na sua região?`,
    isDefault: false
  },
  {
    id: 'tpl-4',
    title: 'Pitch: Curto & Direto para Fechamento Rápido',
    category: 'Direto',
    content: `Olá! Falei com o responsável pelo {{nome}} em {{cidade}}?

Trabalho com soluções de marketing digital focadas em {{categoria}}. Notei que seu perfil no Google tem um excelente potencial não explorado.

Tem 2 minutos hoje para alinharmos uma parceria de captação de clientes?`,
    isDefault: false
  }
];
