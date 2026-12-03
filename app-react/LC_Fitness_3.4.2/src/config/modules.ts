export const modules = [
 {id:'inicio',name:'Início',description:'Resumo da rotina',icon:'house'},
 {id:'alimentos',name:'Alimentos',description:'Diário e banco nutricional',icon:'utensils'},
 {id:'treinos',name:'Treinos',description:'Fichas e exercícios 3D',icon:'dumbbell'},
 {id:'evolucao',name:'Evolução',description:'Peso, medidas e hábitos',icon:'chart'},
 {id:'receitas',name:'Receitas',description:'Biblioteca e preparo',icon:'chef'},
 {id:'saude',name:'Central de saúde',description:'Rotina e informações de saúde',icon:'heart'},
 {id:'science',name:'LC Health Science',description:'Hormônios, medicamentos, estudos e bulas',icon:'book'},
 {id:'comunidade',name:'Comunidade',description:'Relatos, fotos e curtidas',icon:'users'},
 {id:'estoque',name:'Estoque e finanças',description:'Compras, validade e orçamento',icon:'basket'},
 {id:'compras',name:'Compras',description:'Listas, preços e notas fiscais',icon:'basket'},
 {id:'financas',name:'Finanças',description:'Gastos, orçamento e relatórios',icon:'chart'},
 {id:'familia',name:'Família',description:'Até quatro contas independentes',icon:'users'},
 {id:'assinaturas',name:'Assinaturas',description:'FREE, PRO e Família',icon:'crown'},
 {id:'dispositivos',name:'Dispositivos',description:'Relógios e balanças inteligentes',icon:'watch'},
 {id:'perfil',name:'Perfil e configurações',description:'Preferências e privacidade',icon:'settings'},
] as const;
export type ModuleId = typeof modules[number]['id'];
export type Route = ModuleId | 'mais' | 'cadastro';
export function resolveRoute(hash:string):Route {const id=hash.replace(/^#\/?/,'').split('/')[0];return id==='mais'||id==='cadastro'||modules.some(m=>m.id===id)?id as Route:'inicio';}

export const sections:Partial<Record<Route,readonly string[]>>={"alimentos": ["Diário", "Pesquisar alimentos", "Foto da refeição", "Cadastro manual", "Rótulos e OCR", "Favoritos", "Recentes", "Nutrientes"], "treinos": ["Minhas fichas", "Biblioteca 3D", "Grupos musculares", "Treino ativo", "Histórico", "Relatórios"], "receitas": ["Categorias", "Filtros", "Favoritos", "Ingredientes disponíveis", "Planejamento", "Porções e custos"], "evolucao": ["Peso", "Medidas corporais", "Composição corporal", "Fotos de evolução", "Metas", "Hábitos", "Relatórios"], "saude": ["Suplementos", "Vitaminas", "Minerais", "Hormônios", "Medicamentos", "Exames", "Rotina e lembretes", "Monitoramento"], "science": ["Pesquisar fichas", "Suplementos", "Vitaminas", "Minerais", "Aminoácidos", "Hormônios", "Medicamentos", "Exames", "Estudos científicos", "Bulas e fichas técnicas"], "comunidade": ["Feed", "Categorias", "Minhas publicações", "Nova publicação", "Segurança e denúncias"], "estoque": ["Produtos", "Validade", "Consumo", "Movimentações"], "compras": ["Listas de compras", "Comparador de preços", "Notas fiscais", "Histórico de preços"], "financas": ["Gastos", "Orçamento", "Relatórios"], "familia": ["Integrantes", "Convites", "Permissões", "Estoque compartilhado", "Cardápios", "Compras compartilhadas", "Divisão de gastos"], "dispositivos": ["Health Connect", "Smartwatches", "Balanças inteligentes", "Histórico de sincronização", "Permissões"], "assinaturas": ["FREE", "PRO", "Família", "Gerenciar assinatura", "Restaurar compras", "Limites de IA"], "perfil": ["Aparência", "Dados pessoais", "Objetivos", "Preferências", "Notificações", "Segurança", "Contas vinculadas", "Privacidade", "Exportar dados", "Excluir conta", "Suporte"]};
export function resolveSection(hash:string):number {const route=resolveRoute(hash);const raw=hash.replace(/^#\/?/,'').split('/')[1];return raw!==undefined&&/^\d+$/.test(raw)&&sections[route]?.[Number(raw)]?Number(raw):-1;}
