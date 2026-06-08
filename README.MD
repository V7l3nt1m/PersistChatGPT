# 🔓 Button Unlocker — Extensão de Navegador

Extensão que monitora o DOM e remove automaticamente o atributo `disabled` do botão `#composer-submit-button`, além de acionar o botão ao pressionar **Enter**.

---

## 📁 Estrutura de Arquivos

```
unlock-extension/
├── manifest.json   # Configuração da extensão
├── content.js      # Lógica principal (DOM observer + Enter key)
├── popup.html      # Interface do popup
├── popup.js        # Lógica do popup
└── icons/          # Ícones (opcional)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## ⚠️ Limitação Importante — Instalação Temporária

Esta extensão **não está publicada** em nenhuma loja oficial, por isso o comportamento varia por navegador:

| Navegador | Comportamento | Precisa reinstalar? |
|-----------|--------------|---------------------|
| **Chrome / Edge** | Extensão **persiste** entre sessões, mas exibe aviso de segurança ao iniciar | ❌ Não (só clicar em "Manter") |
| **Firefox normal** | Extensão é **removida ao fechar** o browser | ✅ Sim, toda vez |
| **Firefox Developer Edition** | Extensão **persiste** sem publicar | ❌ Não |
| **Firefox Nightly** | Extensão **persiste** sem publicar | ❌ Não |

### Solução definitiva (sem reinstalar nunca)
- **Chrome**: Publicar na [Chrome Web Store](https://chrome.google.com/webstore/devconsole)
- **Firefox**: Publicar na [Mozilla Add-ons (AMO)](https://addons.mozilla.org/developers/) ou assinar com [web-ext](https://extensionworkshop.com/documentation/develop/web-ext-command-reference/)

---

## 🚀 Instalação

### Chrome / Edge / Brave

1. Baixe e descompacte a pasta `unlock-extension/`
2. Abra o navegador e acesse: `chrome://extensions`
3. Ative o **Modo desenvolvedor** (canto superior direito)
4. Clique em **"Carregar sem compactação"**
5. Selecione a pasta `unlock-extension/`
6. ✅ Pronto — a extensão aparece na barra de ferramentas

> **Aviso ao abrir o Chrome:** O Chrome pode exibir um alerta sobre extensões em modo desenvolvedor. Clique em **"Manter extensões ativas"** — isso é normal e não representa risco.

---

### Firefox (instalação temporária — precisa repetir ao abrir o browser)

1. Abra o Firefox e acesse: `about:debugging`
2. Clique em **"Este Firefox"** no menu lateral
3. Clique em **"Carregar extensão temporária..."**
4. Navegue até a pasta e selecione o arquivo `manifest.json`
5. ✅ Pronto — ativo até fechar o Firefox

---

### Firefox Developer Edition ou Nightly (instalação permanente, sem publicar)

1. Baixe o [Firefox Developer Edition](https://www.mozilla.org/firefox/developer/) ou [Firefox Nightly](https://www.mozilla.org/firefox/channel/desktop/#nightly)
2. Acesse `about:config` e defina:
   ```
   xpinstall.signatures.required = false
   ```
3. Siga os mesmos passos da instalação temporária
4. ✅ A extensão **não será removida** ao fechar o browser

---

## 🧩 Funcionalidades

### 🔓 Desbloqueio automático do botão
- Monitora o DOM inteiro com `MutationObserver`
- Remove `disabled` do `#composer-submit-button` sempre que detectado
- Fallback com `setInterval` a cada 500ms

### ⌨️ Atalho Enter
- Pressionar **Enter** aciona o botão diretamente
- **Shift + Enter** é preservado (quebra de linha)
- Funciona mesmo com o botão desabilitado

### 🔔 Notificações visuais
- Toast aparece no canto inferior direito a cada desbloqueio
- Exibe o ID do botão encontrado e o número do evento

### 🎛️ Popup de controle
- Toggle para **ativar/desativar** o monitoramento
- Contador de desbloqueios em tempo real
- Log dos últimos eventos com timestamp

---

## 🛠️ Como usar

1. Clique no ícone da extensão na barra de ferramentas
2. Use o **toggle** para ligar/desligar o monitoramento
3. Navegue normalmente — a extensão age em segundo plano
4. Toda vez que o botão for desbloqueado, uma notificação aparece na página

---

## 📝 Notas técnicas

- `manifest_version: 3` (padrão atual do Chrome e Firefox moderno)
- Permissões usadas: `activeTab`, `storage`
- O observer usa `capture: true` para interceptar o Enter antes dos handlers da página
- O estado (ativo/inativo) é salvo via `chrome.storage.local` e persiste entre abas

---

## 📄 Licença

Uso livre para fins pessoais.