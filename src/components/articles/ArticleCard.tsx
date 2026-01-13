import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';

interface ArticleCardProps {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  category: string;
  imageUrl?: string | null;
  publishedAt?: string | null;
  variant?: 'default' | 'featured' | 'compact';
}

const categoryLabels: Record<string, string> = {
  istorie: 'Istorie',
  noutati: 'Noutăți',
  curiozitati: 'Curiozități',
  opinii: 'Opinii',
};

export function ArticleCard({
  title,
  slug,
  excerpt,
  category,
  imageUrl,
  publishedAt,
  variant = 'default',
}: ArticleCardProps) {
  const formattedDate = publishedAt
    ? format(new Date(publishedAt), 'd MMMM yyyy', { locale: ro })
    : null;

  if (variant === 'featured') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="article-card group"
      >
        <Link to={`/articol/${slug}`} className="block">
          {imageUrl && (
            <div className="aspect-[16/9] overflow-hidden">
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}
          <div className="p-6">
            <span className="category-badge mb-3 inline-block">
              {categoryLabels[category] || category}
            </span>
            <h2 className="font-display text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-3">
              {title}
            </h2>
            {excerpt && (
              <p className="article-excerpt line-clamp-3 mb-4">{excerpt}</p>
            )}
            {formattedDate && (
              <time className="text-xs text-muted-foreground">{formattedDate}</time>
            )}
          </div>
        </Link>
      </motion.article>
    );
  }

  if (variant === 'compact') {
    return (
      <motion.article
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="group flex gap-4 py-4 border-b border-border last:border-0"
      >
        <Link to={`/articol/${slug}`} className="flex gap-4 w-full">
          {imageUrl && (
            <div className="w-24 h-24 flex-shrink-0 overflow-hidden rounded-sm">
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <span className="text-xs text-primary font-medium uppercase tracking-wide">
              {categoryLabels[category] || category}
            </span>
            <h3 className="article-title text-base mt-1 line-clamp-2">{title}</h3>
            {formattedDate && (
              <time className="text-xs text-muted-foreground mt-2 block">
                {formattedDate}
              </time>
            )}
          </div>
        </Link>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="article-card group"
    >
      <Link to={`/articol/${slug}`} className="block">
        {imageUrl && (
          <div className="aspect-[4/3] overflow-hidden">
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <div className="p-4">
          <span className="category-badge mb-2 inline-block">
            {categoryLabels[category] || category}
          </span>
          <h3 className="article-title line-clamp-2 mb-2">{title}</h3>
          {excerpt && (
            <p className="article-excerpt line-clamp-2 mb-3">{excerpt}</p>
          )}
          {formattedDate && (
            <time className="text-xs text-muted-foreground">{formattedDate}</time>
          )}
        </div>
      </Link>
    </motion.article>
  );
}
