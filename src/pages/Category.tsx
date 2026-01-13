import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { EmptyState } from '@/components/articles/EmptyState';
import { supabase } from '@/integrations/supabase/client';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string;
  image_url: string | null;
  published_at: string | null;
}

const categoryLabels: Record<string, string> = {
  istorie: 'Istorie',
  noutati: 'Noutăți',
  curiozitati: 'Curiozități',
  opinii: 'Opinii',
};

const CategoryPage = () => {
  const { category } = useParams();
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (category) {
      fetchArticles();
    }
  }, [category]);

  const fetchArticles = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('articles')
      .select('id, title, slug, excerpt, category, image_url, published_at')
      .eq('published', true)
      .eq('category', category)
      .order('published_at', { ascending: false });

    if (!error && data) {
      setArticles(data);
    }
    setIsLoading(false);
  };

  const categoryTitle = category ? categoryLabels[category] || category : '';

  return (
    <Layout>
      <div className="container py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="section-title text-3xl mb-8">{categoryTitle}</h1>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-pulse text-muted-foreground">Se încarcă...</div>
            </div>
          ) : articles.length === 0 ? (
            <EmptyState message={`Nu există articole în categoria ${categoryTitle} încă.`} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ArticleCard
                    id={article.id}
                    title={article.title}
                    slug={article.slug}
                    excerpt={article.excerpt}
                    category={article.category}
                    imageUrl={article.image_url}
                    publishedAt={article.published_at}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default CategoryPage;
