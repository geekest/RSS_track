import OpenAI from 'openai';
import { Article } from './parser';

interface ClassificationResult {
  category: string;
  tags: string[];
  titleZh?: string;
  summary?: string;
}

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/beta',
});

const CATEGORIES = ['技术', '产品', '创意', '商业', '其他'];

const systemPrompt = `你是一位资深的科技新闻编辑。你需要对新闻进行分类、标签提取、标题翻译和摘要生成。

分类必须从以下选项中选择：${CATEGORIES.join('、')}

请返回一个 JSON 对象，格式如下：
{
  "category": "分类名称",
  "tags": ["标签1", "标签2", "标签3"],
  "titleZh": "中文标题（仅英文标题填写，中文标题留空字符串）",
  "summary": "一句话中文摘要（30字以内，无论原文是中英文，都输出中文）"
}

语言要求：面向产品经理，用词通俗易懂、表达自然流畅，避免机器翻译腔，可适当意译。
标签应该是 1-3 个关键词，能够准确概括新闻内容（如：AI、安全、开源、创业等）。`;

export async function classifyArticle(article: Article): Promise<void> {
  try {
    const message = await client.chat.completions.create({
      model: 'deepseek-chat',
      max_tokens: 256,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: `请对以下新闻进行处理：\n\n标题：${article.title}${article.description ? `\n简介：${article.description}` : ''}`,
        },
      ],
    });

    const responseText = message.choices[0].message.content || '';

    try {
      // Extract JSON from response (might be wrapped in markdown code blocks)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const result: ClassificationResult = JSON.parse(jsonMatch[0]);
        article.category = result.category;
        article.tags = result.tags;
        if (result.titleZh) article.titleZh = result.titleZh;
        if (result.summary) article.summary = result.summary;
      }
    } catch (parseError) {
      console.error(`Failed to parse AI response for "${article.title}":`, parseError);
    }
  } catch (error) {
    console.error(`Error classifying article "${article.title}":`, error);
  }
}

export async function classifyAllArticles(articles: Article[]): Promise<Article[]> {
  console.log(`🤖 Classifying ${articles.length} articles with AI...`);

  for (let i = 0; i < articles.length; i++) {
    await classifyArticle(articles[i]);
    if ((i + 1) % 5 === 0) {
      console.log(`  ✓ Classified ${i + 1}/${articles.length}`);
    }
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log(`✅ Classification complete`);
  return articles;
}
