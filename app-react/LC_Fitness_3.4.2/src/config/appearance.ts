export const palettes=[['lime','Verde LC','#b0f52c','#396900'],['blue','Azul','#65b5ff','#095da5'],['purple','Roxo','#c3a6ff','#7042b7'],['orange','Laranja','#ffb454','#a65300'],['red','Vermelho','#ff8790','#ae253a'],['gold','Dourado','#e9c66b','#806000']] as const;
export type Accent=typeof palettes[number][0];
export function validAccent(x:string|null):Accent{return palettes.some(p=>p[0]===x)?x as Accent:'lime'}
