import { supabase } from "@/integrations/supabase/client";

export interface ArticleResult {
  title: string;
  source: string;
  extracted_text: string;
  error: string | null;
}

export async function fetchArticleText(url: string): Promise<ArticleResult> {
  const { data, error } = await supabase.functions.invoke("fetch-article", {
    body: { url },
  });

  if (error) {
    return {
      title: "",
      source: "",
      extracted_text: "",
      error: "This site prevents automatic reading. Please copy and paste the article text instead.",
    };
  }

  return data as ArticleResult;
}
