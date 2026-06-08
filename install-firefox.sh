#!/bin/bash

echo "🔧 Instalando Persist CHATGPT no Firefox..."

# Fechar Firefox
echo "Fechando Firefox..."
pkill firefox
sleep 2

# Garantir que a configuração está correta
echo "Configurando about:config..."
cat >> ~/.mozilla/firefox/*.default-release/prefs.js << EOF
user_pref("xpinstall.signatures.required", false);
EOF

# Criar arquivo de instalação
cd ~/Music/PersistChatGPT

# Criar manifest sem browser_specific_settings (funciona melhor)
cat > manifest.json << 'EOF'
{
  "manifest_version": 3,
  "name": "Persist CHATGPT",
  "description": "Desbloqueia o botão de envio automaticamente",
  "version": "1.0.0",
  "permissions": ["activeTab", "storage"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": "icone.png"
  },
  "content_scripts": [
    {
      "matches": ["https://chat.openai.com/*", "https://chatgpt.com/*"],
      "js": ["content.js"]
    }
  ]
}
EOF

# Criar arquivo .xpi
zip -r persist-chatgpt.xpi * -x "*.sh" "*.xpi"

# Instalar
EXTENSION_DIR="$HOME/.mozilla/firefox/$(ls ~/.mozilla/firefox/ | grep default-release | head -1)/extensions"
mkdir -p "$EXTENSION_DIR"
cp persist-chatgpt.xpi "$EXTENSION_DIR/persist-chatgpt@example.com.xpi"

echo "✅ Instalação concluída!"
echo "Abra o Firefox e vá para about:addons para verificar"
