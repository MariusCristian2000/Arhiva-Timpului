import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { Layout } from '@/components/layout/Layout';
import { supabase } from '@/integrations/supabase/client';

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  image_url: string | null;
  published_at: string | null;
  author_id: string;
}

const categoryLabels: Record<string, string> = {
  istorie: 'Istorie',
  noutati: 'Noutăți',
  curiozitati: 'Curiozități',
  opinii: 'Opinii',
};

const ArticlePage = () => {
  const { slug } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (slug) {
      fetchArticle();
    }
  }, [slug]);

  const fetchArticle = async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single();

    if (error || !data) {
      setNotFound(true);
    } else {
      setArticle(data);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-16 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Se încarcă...</div>
        </div>
      </Layout>
    );
  }

  if (notFound || !article) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <h1 className="font-display text-3xl font-bold mb-4">Articol negăsit</h1>
          <p className="text-muted-foreground mb-6">
            Articolul pe care îl cauți nu există sau nu mai este disponibil.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Înapoi la pagina principală
          </Link>
        </div>
      </Layout>
    );
  }

  const formattedDate = article.published_at
    ? format(new Date(article.published_at), 'd MMMM yyyy', { locale: ro })
    : null;

  return (
    <Layout>
      <article className="container py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Back Link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Înapoi
          </Link>

          {/* Category */}
          <span className="category-badge mb-4 inline-block">
            {categoryLabels[article.category] || article.category}
          </span>

          {/* Title */}
          <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-4">
            {article.title}
          </h1>

          {/* Date */}
          {formattedDate && (
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-8">
              <Calendar className="h-4 w-4" />
              <time>{formattedDate}</time>
            </div>
          )}

          {/* Image */}
          {article.image_url && (
            <div className="rounded-lg overflow-hidden mb-8">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-auto"
              />
            </div>
          )}

          {/* Content */}
          <div className="prose prose-lg max-w-none">
            {article.content.split('\n').map((paragraph, index) => (
              <p key={index} className="mb-4 text-foreground leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.div>
      </article>
    </Layout>
  );
};

export default ArticlePage;
