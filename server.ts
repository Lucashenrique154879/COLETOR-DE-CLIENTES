import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_LEADS, INITIAL_TEMPLATES } from './src/data/initialData.js';
import { Lead } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory data storage for leads and templates
let leadsStore: Lead[] = [...INITIAL_LEADS];
let templatesStore = [...INITIAL_TEMPLATES];

// Initialize Gemini AI Client (Server-side)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
});

// Helper: Format Brazilian Phone
function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11) {
    return `+55 ${digits.substring(0, 2)} ${digits.substring(2, 7)}-${digits.substring(7)}`;
  } else if (digits.length === 10) {
    return `+55 ${digits.substring(0, 2)} ${digits.substring(2, 6)}-${digits.substring(6)}`;
  } else if (digits.startsWith('55') && digits.length >= 12) {
    const ddd = digits.substring(2, 4);
    const num = digits.substring(4);
    return `+55 ${ddd} ${num.length === 9 ? `${num.substring(0, 5)}-${num.substring(5)}` : `${num.substring(0, 4)}-${num.substring(4)}`}`;
  }
  return phone;
}

// API Routes

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 2. Get leads
app.get('/api/leads', (req, res) => {
  const { search, status, category, city, hasWebsite } = req.query;

  let filtered = [...leadsStore];

  if (search) {
    const term = String(search).toLowerCase();
    filtered = filtered.filter(
      (l) =>
        l.name.toLowerCase().includes(term) ||
        l.category.toLowerCase().includes(term) ||
        l.phone.includes(term) ||
        l.address.toLowerCase().includes(term) ||
        l.city.toLowerCase().includes(term)
    );
  }

  if (status && status !== 'todos') {
    filtered = filtered.filter((l) => l.status === status);
  }

  if (category) {
    filtered = filtered.filter((l) => l.category.toLowerCase() === String(category).toLowerCase());
  }

  if (city) {
    filtered = filtered.filter((l) => l.city.toLowerCase().includes(String(city).toLowerCase()));
  }

  if (hasWebsite !== undefined && hasWebsite !== '') {
    const boolVal = hasWebsite === 'true';
    filtered = filtered.filter((l) => l.hasWebsite === boolVal);
  }

  // Sort by capturedAt descending
  filtered.sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());

  res.json({
    total: leadsStore.length,
    filteredCount: filtered.length,
    leads: filtered
  });
});

// 3. Create or receive single lead (from Chrome extension or dashboard)
app.post('/api/leads', (req, res) => {
  const body = req.body;

  if (!body.name) {
    return res.status(400).json({ error: 'Nome do estabelecimento é obrigatório' });
  }

  const rawPhone = (body.phone || '').replace(/\D/g, '');
  
  // Check duplicate
  const existingIndex = leadsStore.findIndex(
    (l) => (rawPhone && l.rawPhone === rawPhone) || (l.name.toLowerCase() === body.name.toLowerCase() && l.city === (body.city || ''))
  );

  const formattedPhone = formatPhone(body.phone || '');

  const newLead: Lead = {
    id: body.id || `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: body.name,
    category: body.category || 'Comércio Local',
    phone: formattedPhone || body.phone || '',
    rawPhone: rawPhone || body.rawPhone || '',
    address: body.address || 'Endereço registrado no Google Maps',
    city: body.city || 'São Paulo',
    state: body.state || 'SP',
    rating: typeof body.rating === 'number' ? body.rating : parseFloat(body.rating) || 4.7,
    reviewCount: typeof body.reviewCount === 'number' ? body.reviewCount : parseInt(body.reviewCount) || 15,
    website: body.website || '',
    hasWebsite: !!(body.website && body.website.trim().length > 3),
    mapUrl: body.mapUrl || '',
    status: body.status || 'novo',
    notes: body.notes || 'Capturado via Extensão Chrome',
    capturedAt: new Date().toISOString(),
    tags: body.tags || ['Google Maps']
  };

  if (existingIndex >= 0) {
    // Update existing lead with new info
    leadsStore[existingIndex] = {
      ...leadsStore[existingIndex],
      ...newLead,
      id: leadsStore[existingIndex].id, // keep original ID
      capturedAt: leadsStore[existingIndex].capturedAt // keep original date
    };
    return res.json({ message: 'Lead atualizado', lead: leadsStore[existingIndex], updated: true });
  }

  leadsStore.unshift(newLead);
  res.status(201).json({ message: 'Lead salvo com sucesso', lead: newLead, created: true });
});

// 4. Batch add leads
app.post('/api/leads/batch', (req, res) => {
  const { leads } = req.body;
  if (!Array.isArray(leads)) {
    return res.status(400).json({ error: 'Formato inválido. Esperava array de leads.' });
  }

  let addedCount = 0;
  let updatedCount = 0;

  leads.forEach((item) => {
    const rawPhone = (item.phone || '').replace(/\D/g, '');
    const existingIndex = leadsStore.findIndex(
      (l) => (rawPhone && l.rawPhone === rawPhone) || l.name.toLowerCase() === (item.name || '').toLowerCase()
    );

    const leadObj: Lead = {
      id: item.id || `lead-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name: item.name,
      category: item.category || 'Comércio Local',
      phone: formatPhone(item.phone || ''),
      rawPhone: rawPhone,
      address: item.address || 'Endereço no Google Maps',
      city: item.city || 'São Paulo',
      state: item.state || 'SP',
      rating: parseFloat(item.rating) || 4.5,
      reviewCount: parseInt(item.reviewCount) || 20,
      website: item.website || '',
      hasWebsite: !!(item.website && item.website.trim().length > 3),
      mapUrl: item.mapUrl || '',
      status: 'novo',
      notes: item.notes || 'Batch Import Google Maps',
      capturedAt: new Date().toISOString(),
      tags: ['Google Maps', 'Batch']
    };

    if (existingIndex >= 0) {
      leadsStore[existingIndex] = { ...leadsStore[existingIndex], ...leadObj, id: leadsStore[existingIndex].id };
      updatedCount++;
    } else {
      leadsStore.unshift(leadObj);
      addedCount++;
    }
  });

  res.json({ message: 'Lote processado', addedCount, updatedCount, totalInDb: leadsStore.length });
});

// 5. Update lead
app.put('/api/leads/:id', (req, res) => {
  const { id } = req.params;
  const index = leadsStore.findIndex((l) => l.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Lead não encontrado' });
  }

  leadsStore[index] = {
    ...leadsStore[index],
    ...req.body,
    id // preserve id
  };

  res.json({ message: 'Lead atualizado com sucesso', lead: leadsStore[index] });
});

// 6. Delete single lead
app.delete('/api/leads/:id', (req, res) => {
  const { id } = req.params;
  const initialLen = leadsStore.length;
  leadsStore = leadsStore.filter((l) => l.id !== id);

  if (leadsStore.length === initialLen) {
    return res.status(404).json({ error: 'Lead não encontrado' });
  }

  res.json({ message: 'Lead removido com sucesso' });
});

// 7. Bulk Delete
app.post('/api/leads/bulk-delete', (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) {
    return res.status(400).json({ error: 'ids deve ser um array' });
  }

  leadsStore = leadsStore.filter((l) => !ids.includes(l.id));
  res.json({ message: 'Leads removidos', remaining: leadsStore.length });
});

// 8. Generate Gemini AI Personalized Message for WhatsApp
app.post('/api/generate-message', async (req, res) => {
  try {
    const { lead, objective, tone, customInstructions } = req.body;

    if (!lead || !lead.name) {
      return res.status(400).json({ error: 'Dados do lead incompletos.' });
    }

    const prompt = `
Você é um especialista em vendas B2B e copywriting para WhatsApp em português do Brasil.
Sua missão é criar uma mensagem altamente personalizada e de alta conversão para ser enviada via WhatsApp Web para um potencial cliente capturado no Google Maps.

INFORMAÇÕES DO CLIENTE (LEAD):
- Nome do Estabelecimento: ${lead.name}
- Categoria / Ramo: ${lead.category || 'Empresa Local'}
- Cidade/Região: ${lead.city || 'Região Local'} ${lead.state ? `- ${lead.state}` : ''}
- Nota no Google Maps: ${lead.rating || 4.8} ⭐
- Número de Avaliações: ${lead.reviewCount || 30} avaliações
- Possui Site Oficial?: ${lead.hasWebsite ? `Sim (${lead.website})` : 'NÃO POSSUI SITE (Oportunidade de criar site)'}

OBJETIVO DA MENSAGEM:
${objective || 'Criação de site profissional e presença digital de alta conversão'}

TOM DE VOZ DESEJADO:
${tone || 'persuasivo e amigável'}

${customInstructions ? `INSTRUÇÕES ADICIONAIS DO USUÁRIO:\n${customInstructions}\n` : ''}

REGRAS OBRIGATÓRIAS DE ESTRUTURA PARA WHATSAPP:
1. Comece com uma saudação natural e mencione o nome exato do estabelecimento (${lead.name}) e a cidade (${lead.city || 'sua região'}).
2. Faça um elogio sincero à reputação deles no Google Maps (destacando a nota ${lead.rating} e as ${lead.reviewCount} avaliações).
3. Identifique o ponto de dor principal:
   - Se NÃO possui site: Explique como perder potenciais clientes em ${lead.city} que buscam no Google por ${lead.category} e não encontram um site oficial.
   - Se já possui site: Foque em aumentar os agendamentos/pedidos automáticos pelo WhatsApp e criar anúncios no topo do Google.
4. Termine com uma Chamada para Ação (CTA) leve e irresistível de resposta rápida (ex: "Posso te mandar um exemplo de 30 segundos no WhatsApp sem compromisso?").
5. Use formatação de WhatsApp como *negrito* para termos importantes e poucos emojis estratégicos (máximo 3 ou 4 emojis no texto todo).
6. A mensagem deve ter no máximo 3 ou 4 parágrafos curtos, ideal para leitura rápida no celular.

Retorne APENAS o texto da mensagem final pronto para copiar e enviar no WhatsApp Web. Não inclua explicações ou aspas em volta.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt
    });

    const generatedText = response.text ? response.text.trim() : '';

    res.json({
      success: true,
      message: generatedText
    });
  } catch (error: any) {
    console.error('Erro ao gerar mensagem com Gemini:', error);
    res.status(500).json({
      error: 'Erro ao conectar com a inteligência artificial Gemini.',
      details: error.message
    });
  }
});

// 8.5 AI Lead Intelligence Analysis Endpoint
app.post('/api/ai-lead-intelligence', async (req, res) => {
  const { lead } = req.body || {};
  if (!lead || !lead.name) {
    return res.status(400).json({ error: 'Dados do lead são obrigatórios.' });
  }

  try {
    const prompt = `
Você é um consultor estratégico de vendas B2B e especialista em Inteligência de Negócios Locais.
Analise o seguinte lead extraído do Google Maps e calcule seu score comercial, oportunidade e sequência de mensagens:

DADOS DO LEAD:
- Nome: ${lead.name}
- Categoria: ${lead.category || 'Empresa Local'}
- Cidade/UF: ${lead.city || 'São Paulo'} / ${lead.state || 'SP'}
- Nota Google Maps: ${lead.rating || 4.5} ⭐
- Avaliações: ${lead.reviewCount || 20}
- Possui Website?: ${lead.hasWebsite ? `Sim (${lead.website})` : 'NÃO POSSUI WEBSITE'}
- Observações: ${lead.notes || ''}

Forneça a análise estritamente em formato JSON válido, sem trechos em markdown em volta, com a seguinte estrutura:
{
  "score": número de 0 a 100 (ex: 92 para sem site e nota alta, 70 para com site),
  "opportunityType": "Título da principal oportunidade de serviço (ex: Criação de Website de Alta Conversão + Robô WhatsApp)",
  "estimatedValue": "Estimativa de valor do contrato em R$ (ex: R$ 1.500 - R$ 3.000)",
  "keyPainPoints": [
    "Ponto de dor 1",
    "Ponto de dor 2",
    "Ponto de dor 3"
  ],
  "pitchAngle": "Resumo de 1 frase do ângulo ideal para abordagem comercial",
  "recommendedNextStep": "Próximo passo recomendado de abordagem",
  "followUpMessages": {
    "step1": "Texto da Mensagem 1 (Apresentação Inicial WhatsApp)",
    "step2": "Texto da Mensagem 2 (Follow-up 24h depois focando no valor)",
    "step3": "Texto da Mensagem 3 (Última tentativa consultiva)"
  }
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt
    });

    const rawText = response.text ? response.text.trim() : '';
    // Strip ```json if needed
    const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    const insight = JSON.parse(cleanJson);

    // Save to lead in store if exists
    const leadInStore = leadsStore.find((l) => l.id === lead.id);
    if (leadInStore) {
      leadInStore.aiInsight = insight;
    }

    res.json({ success: true, insight });
  } catch (error: any) {
    console.error('Erro na análise de inteligência do lead:', error);
    // Fallback default insight if AI error
    const fallbackInsight = {
      score: lead.hasWebsite ? 72 : 94,
      opportunityType: lead.hasWebsite ? 'Automação WhatsApp & Google Ads' : 'Criação de Website Profissional & Atendimento Automático',
      estimatedValue: lead.hasWebsite ? 'R$ 1.200 - R$ 2.500' : 'R$ 1.800 - R$ 3.500',
      keyPainPoints: [
        lead.hasWebsite ? 'Site atual pode não ter captura direta via WhatsApp' : 'Não tem site cadastrado no Google Maps',
        'Grande volume de clientes locais buscando no Google sem conversão automática'
      ],
      pitchAngle: 'Destacar o potencial da excelente avaliação no Google Maps para gerar contatos diretos no WhatsApp',
      recommendedNextStep: 'Enviar mensagem de apresentação com protótipo rápido',
      followUpMessages: {
        step1: `Olá equipe do ${lead.name}! Vi seu excelente perfil no Google Maps com nota ${lead.rating || 4.8} ⭐...`,
        step2: `Oi! Passando rapidamente para saber se conseguiram ver a ideia de captação para o ${lead.name}?`,
        step3: `Olá! Não quero insistir, mas adoraria te enviar um exemplo gratuito em 30 seg. Abraços!`
      }
    };
    res.json({ success: true, insight: fallbackInsight });
  }
});

// 9. Simulator Endpoint for in-dashboard Google Maps Prospecting
app.post('/api/simulate-scrape', (req, res) => {
  const { query, city, quantity = 5 } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Termo de busca obrigatório (ex: Dentistas, Barbearias).' });
  }

  const targetCity = city || 'São Paulo';
  const targetQty = Math.min(Math.max(parseInt(quantity) || 5, 1), 15);

  const mockCategories: Record<string, string[]> = {
    dentista: ['Odontologia Clínica', 'Invisalign & Ortodontia', 'Implantes & Estética'],
    barbearia: ['Barbearia Tradicional', 'Corte & Barba Premium', 'Estética Masculina'],
    oficina: ['Mecânica Geral', 'Auto Elétrica & Injeção', 'Funilaria & Pintura'],
    restaurante: ['Restaurante & Bistro', 'Hamburgueria Artesanal', 'Pizzeria & Delivery'],
    pet: ['Pet Shop & Banho e Tosa', 'Clínica Veterinária 24h', 'Hospital Veterinário'],
    academia: ['Studio de Pilates', 'Academia & Crossfit', 'Treinamento Funcional'],
    contabilidade: ['Contabilidade Consultiva', 'Assessoria Fiscal', 'Abertura de Empresas']
  };

  const matchedCatKey = Object.keys(mockCategories).find((k) => query.toLowerCase().includes(k)) || 'dentista';
  const subCategories = mockCategories[matchedCatKey] || ['Comércio Local', 'Serviços Prestados'];

  const namesList = [
    `Centro de ${query.charAt(0).toUpperCase() + query.slice(1)} ${targetCity}`,
    `Studio ${query.charAt(0).toUpperCase() + query.slice(1)} Prime`,
    `Grupo ${query.charAt(0).toUpperCase() + query.slice(1)} & Saúde`,
    `${query.charAt(0).toUpperCase() + query.slice(1)} Doutor Silva`,
    `${query.charAt(0).toUpperCase() + query.slice(1)} Express ${targetCity}`,
    `Espaço ${query.charAt(0).toUpperCase() + query.slice(1)} Vip`,
    `Instituto de ${query.charAt(0).toUpperCase() + query.slice(1)} Avançada`
  ];

  const dddMap: Record<string, string> = {
    'São Paulo': '11',
    'Rio de Janeiro': '21',
    Curitiba: '41',
    'Belo Horizonte': '31',
    Campinas: '19',
    PortoAlegre: '51',
    Salvador: '71',
    Brasília: '61'
  };

  const ddd = dddMap[targetCity] || '11';

  const newScrapedLeads: Lead[] = [];

  for (let i = 0; i < targetQty; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const num2 = Math.floor(1000 + Math.random() * 9000);
    const phone = `+55 ${ddd} 9${num}-${num2}`;
    const rawPhone = `55${ddd}9${num}${num2}`;
    const hasWeb = Math.random() > 0.45; // 45% have no website (great for sales!)
    const nameStr = namesList[i % namesList.length] + (i > 6 ? ` ${i + 1}` : '');

    const newLead: Lead = {
      id: `lead-sim-${Date.now()}-${i}`,
      name: nameStr,
      category: subCategories[i % subCategories.length],
      phone: phone,
      rawPhone: rawPhone,
      address: `Rua Central, ${100 + i * 45} - Centro, ${targetCity}`,
      city: targetCity,
      state: ddd === '11' || ddd === '19' ? 'SP' : ddd === '21' ? 'RJ' : 'PR',
      rating: parseFloat((4.2 + Math.random() * 0.8).toFixed(1)),
      reviewCount: Math.floor(15 + Math.random() * 180),
      website: hasWeb ? `https://www.${nameStr.toLowerCase().replace(/[^a-z]/g, '')}.com.br` : '',
      hasWebsite: hasWeb,
      mapUrl: `https://maps.google.com/?q=${encodeURIComponent(nameStr + ' ' + targetCity)}`,
      status: 'novo',
      notes: `Extratado via Simulador LeadMap para busca "${query} em ${targetCity}"`,
      capturedAt: new Date().toISOString(),
      tags: [query, targetCity, hasWeb ? 'Com Site' : 'Sem Site']
    };

    leadsStore.unshift(newLead);
    newScrapedLeads.push(newLead);
  }

  res.json({
    message: `${newScrapedLeads.length} leads extraídos do Google Maps para "${query}"`,
    extractedLeads: newScrapedLeads,
    totalCount: leadsStore.length
  });
});

// Vite Middleware for Development / Static serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor LeadMap rodando na porta ${PORT}`);
  });
}

startServer();
