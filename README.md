# Central Comercial

Portal com os links dos painéis e sistemas da equipe. A lista vem do arquivo `links.txt`.

## De onde vêm os links

1. **GitHub:** quem abre o site vê a lista do `links.txt` deste repositório.
2. **Pasta da equipe:** quem clica em **Conectar pasta** passa a ver o `links.txt` da pasta escolhida ou de uma subpasta (até 3 níveis). O site confere o arquivo a cada 5 segundos e quando a janela volta ao primeiro plano: salvou o TXT, o link aparece.

O site só lê o TXT. Para mudar os links, edite o arquivo.

## Formato do links.txt

```
Pasta: https://link-da-pasta-compartilhada
Nome | Endereço | Categoria | Descrição | Ícone | Cor
```

Só o nome e o endereço são obrigatórios. Uma linha que começa com `#` fica desativada. Em **Conectar pasta > Montar linha do TXT**, o site monta a linha pronta para copiar.

## Uma conexão para todos os painéis

Conecte na central a **pasta-raiz** da equipe, a que contém o `links.txt` e as subpastas dos painéis. Os sites em `https://comercialadrclaude-adr.github.io/` dividem o armazenamento do navegador, então cada painel adaptado usa a mesma pasta e procura a subpasta dele.

- A conexão vale por pessoa, navegador e computador. O navegador não permite passar uma pasta local de um computador para outro.
- Com "Permitir em todas as visitas", os painéis abrem sozinhos. Sem isso, o navegador pede a permissão no primeiro clique.
- Trocar ou desconectar a pasta na central vale para todos os painéis adaptados.
- Se um painel conectar só uma subpasta da pasta da central, a central volta a publicar a pasta maior.

### Adaptar um painel

```html
<script src="/Central-Comercial/pasta-central.js"></script>
<script>
PastaCentral.ligar({
  nomes: ['Produtividade de Esgoto'],         // nome da subpasta do painel
  pronto: (pasta, raiz) => leArquivos(pasta), // já com permissão de leitura
  clique: (raiz) => mostra('Clique na página para abrir a pasta ' + raiz.name),
  semPasta: (raiz) => mostra(raiz ? 'Subpasta não encontrada' : 'Conecte a pasta')
});
botao.onclick = () => PastaCentral.conectar();
</script>
```

`pronto` é chamado de novo quando a pasta é trocada em outra aba. A pasta fica no IndexedDB `aguas_central_pasta`, loja `pasta`, chave `raiz`, o mesmo lugar que o painel **Corte e Religação** já usa.

## Prévia dos sites

Ao escolher um link, o espaço da direita mostra uma imagem da página inicial com **dados fictícios**. O painel só abre, e só lê a pasta, quando alguém clica em **Abrir site**.

As imagens ficam em `previas/`, com o nome do repositório em minúsculas: `https://comercialadrclaude-adr.github.io/SAC/` usa `previas/sac.webp`. Para sites de fora, use o domínio, como `previas/www.exemplo.com.br.webp`. Tamanho sugerido: 1200 x 1120. Ao trocar uma imagem, aumente `VPREVIA` no `index.html`. Sem imagem, aparece um cartão com o nome e o botão de abrir. Não use prints com dados reais: o repositório é público.

## Compartilhar

O botão **Compartilhar** copia o endereço do site e o link da linha `Pasta:`. Cada pessoa abre o link, clica em "Adicionar atalho ao OneDrive" e conecta a pasta uma vez, no Chrome ou no Edge.

## Arquivos

| Arquivo | Uso |
|---|---|
| `index.html` | o portal |
| `pasta-central.js` | conexão de pasta dividida com os outros painéis |
| `links.txt` | lista de links |
| `previas/` | imagens de exemplo dos sites, com dados fictícios |
| `laboratorio.html` | testes e ajustes da rolagem |
| `rolagem.json` | ajuste da rolagem que vale para todos |

Este repositório é público: o que estiver no `links.txt` daqui pode ser visto por qualquer pessoa.
