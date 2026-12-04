# ContentSummarizer AI

An AI-powered web application that converts long articles, lecture notes, reports, and other text into clear and meaningful summaries using Google Gemini AI.

## About the Project

ContentSummarizer AI helps students and other users save time by summarizing lengthy content. Users can paste their text, select their preferred summary length, and generate a summary using Artificial Intelligence.

The application provides a simple and user-friendly interface for understanding large amounts of information quickly.

## Features

- **AI Text Summarization:** Generate summaries from lengthy text.
- **Short Summary:** Get a quick overview in 2–3 sentences.
- **Medium Summary:** Generate a summary with important points.
- **Detailed Summary:** Get a more comprehensive explanation.
- **Copy Summary:** Copy generated summaries easily.
- **User Authentication:** Secure login and registration using Supabase.
- **Summary History:** Save and access previously generated summaries.
- **Responsive Design:** Use the application on different screen sizes.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Website structure |
| CSS | Website styling |
| JavaScript | Application functionality |
| Google Gemini API | AI text summarization |
| Supabase | Database and authentication |
| Supabase Edge Functions | Secure backend processing |
| GitHub | Source code management |
| Render | Website deployment |

## How It Works

1. The user logs into the application.
2. The user pastes lengthy content into the input area.
3. The user selects Short, Medium, or Detailed.
4. The application sends the content to a Supabase Edge Function.
5. The Edge Function securely communicates with Google Gemini AI.
6. Gemini generates the summary.
7. The summary is displayed on the website.
8. The user can copy the summary or save it in history.

## Project Structure

```text
ContentSummarizerAI/
│
├── index.html
├── package.json
├── README.md
│
├── css/
│   └── styles.css
│
├── js/
│   ├── config.js
│   ├── auth.js
│   └── app.js
│
└── supabase/
    └── functions/
        └── summarize-content/
            └── index.ts
```

*Note: Update this structure if your actual project uses different filenames or folders.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project

```bash
cd ContentSummarizerAI
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Supabase

Connect your existing Supabase project using its Project URL and publishable key.

### 5. Configure Gemini API

Add your Gemini API key to Supabase Edge Function Secrets.

Secret name:

```text
GEMINI_API_KEY
```

Never expose your Gemini API key in frontend code or upload it to GitHub.

### 6. Run the Application

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Deployment

The application can be deployed using Render.

1. Push the project to GitHub.
2. Connect the GitHub repository to Render.
3. Select Static Site if the application is a frontend-only Vite application.
4. Configure the build command and publish directory.
5. Add the required public Supabase environment variables.
6. Deploy the application.

## Future Enhancements

- PDF and document summarization.
- Multiple language support.
- Download summaries as PDF.
- AI-powered question generation.
- Improved summary history and search.
- Voice-based content input.

## Conclusion

ContentSummarizer AI is designed to make reading and understanding lengthy information easier. By combining Google Gemini AI with Supabase, the application provides an accessible platform for faster and smarter content summarization.

---

**Project Name:** ContentSummarizer AI  
**Category:** Artificial Intelligence / Web Application  
**AI Model Provider:** Google Gemini  
**Database and Authentication:** Supabase
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/ace8fe22-72c6-4c2c-b057-f6cf42b23984" />
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/1e6b1e33-6c99-4711-98a7-ced4627a3e7e" />
<img width="960" height="600" alt="image" src="https://github.com/user-attachments/assets/f6295c1e-7da4-44b5-b5c2-8de5fa9a6b0f" />
