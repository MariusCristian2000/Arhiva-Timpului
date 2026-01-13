import { useEffect, useState } from 'react';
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

const Index = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('id, title, slug, excerpt, category, image_url, published_at')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .limit(12);

    if (!error && data) {
      setArticles(data);
    }
    setIsLoading(false);
  };

  const featuredArticle = articles[0];
  const recentArticles = articles.slice(1, 5);
  const moreArticles = articles.slice(5);

  return (
    <Layout>
      <div className="container py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-pulse text-muted-foreground">Se încarcă...</div>
          </div>
        ) : articles.length === 0 ? (
          <EmptyState />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Featured Section */}
            {featuredArticle && (
              <section className="mb-12">
                <div className="grid md:grid-cols-2 gap-8">
                  <ArticleCard
                    id={featuredArticle.id}
                    title={featuredArticle.title}
                    slug={featuredArticle.slug}
                    excerpt={featuredArticle.excerpt}
                    category={featuredArticle.category}
                    imageUrl={featuredArticle.image_url}
                    publishedAt={featuredArticle.published_at}
                    variant="featured"
                  />
                  
                  {recentArticles.length > 0 && (
                    <div className="space-y-0">
                      <h2 className="section-title text-lg mb-4">Articole Recente</h2>
                      {recentArticles.map((article, index) => (
                        <motion.div
                          key={article.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <ArticleCard
                            id={article.id}
                            title={article.title}
                            slug={article.slug}
                            category={article.category}
                            imageUrl={article.image_url}
                            publishedAt={article.published_at}
                            variant="compact"
                          />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* More Articles Grid */}
            {moreArticles.length > 0 && (
              <section>
                <h2 className="section-title">Mai Multe Articole</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {moreArticles.map((article, index) => (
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
              </section>
            )}
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default Index;
