# Brain Power AI Rhythm / 脑力节奏

![Icon](https://picsum.photos/32/32)

A bilingual, AI-generated rhythm game. Type any text, lyrics, or meme, and the AI (Gemini, GPT, DeepSeek, etc.) will generate a playable beatmap instantly.

一个双语的、由 AI 生成的音乐节奏游戏。输入任何文本、歌词或梗，AI（支持 Gemini, GPT, DeepSeek 等）将即时生成可游玩的谱面。

## Features / 功能

*   **AI Beatmap Generation**: Analyzes text rhythm and creates gameplay.
    *   **AI 谱面生成**: 分析文本节奏并创建游戏玩法。
*   **Multi-Model Support**: Configure OpenAI, DeepSeek, Claude, Ollama (Local), or Google Gemini.
    *   **多模型支持**: 可配置 OpenAI, DeepSeek, Claude, Ollama (本地) 或 Google Gemini。
*   **Bilingual Interface**: Seamlessly switch between English and Chinese.
    *   **双语界面**: 无缝切换中文和英文。
*   **Gameplay**: 4-lane rhythm game (Mania style) with scoring and combos.
    *   **游戏玩法**: 4 轨道下落式节奏游戏 (Mania 风格)，包含计分和连击系统。

## Configuration / 配置

Click the **Settings (Gear)** icon on the main menu to configure your AI provider.
点击主菜单上的 **设置 (齿轮)** 图标来配置您的 AI 服务商。

### Supported Providers / 支持的服务商

1.  **Google Gemini**: Uses the official Google GenAI SDK.
2.  **OpenAI (GPT)**: Connects to standard OpenAI endpoints.
3.  **DeepSeek**: Compatible with OpenAI format.
4.  **Anthropic (Claude)**: Uses direct API calls (requires CORS proxy or backend usually, mostly for demo).
5.  **Ollama (Local)**: Connect to your local LLM (e.g., `http://localhost:11434/v1`).

## How to Play / 如何游玩

1.  **Enter Text**: Type "O-oooooooooo AAA" or paste lyrics.
    *   **输入文本**: 输入 "O-oooooooooo AAA" 或粘贴歌词。
2.  **Generate**: Click "Generate & Play".
    *   **生成**: 点击 "生成并游玩"。
3.  **Rhythm**: Hit the keys when notes reach the bottom line.
    *   **节奏**: 当音符到达底部判定线时按下对应按键。

**Controls / 按键**: `D` `F` `J` `K` (or Arrow Keys / 或方向键)

## Tech Stack / 技术栈

*   React 19
*   TypeScript
*   Tailwind CSS
*   Google GenAI SDK
*   Lucide React (Icons)
*   Web Audio API (Synthesizer)

---

*Note: API Keys are stored locally in your browser's LocalStorage.*
*注意: API 密钥仅保存在您浏览器的 LocalStorage 中。*
