import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

const articleSchema = z.object({
  title: z.string().min(5, 'Titlul trebuie să aibă minim 5 caractere'),
  content: z.string().min(50, 'Conținutul trebuie să aibă minim 50 de caractere'),
  excerpt: z.string().optional(),
  category: z.enum(['istorie', 'noutati', 'curiozitati', 'opinii']),
  image_url: z.string().url('URL invalid').optional().or(z.literal('')),
});

const ArticleEditorPage = () => {
  const { id } = useParams();
  const isNew = id === 'nou';
  const { user, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState<string>('');
  const [imageUrl, setImageUrl] = useState('');
  const [published, setPublished] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/auth');
    } else if (!isLoading && !isAdmin) {
      navigate('/');
    }
  }, [user, isAdmin, isLoading, navigate]);

  useEffect(() => {
    if (!isNew && id && isAdmin) {
      fetchArticle();
    }
  }, [id, isNew, isAdmin]);

  const fetchArticle = async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      toast({
        title: 'Eroare',
        description: 'Articolul nu a fost găsit.',
        variant: 'destructive',
      });
      navigate('/admin');
      return;
    }

    setTitle(data.title);
    setContent(data.content);
    setExcerpt(data.excerpt || '');
    setCategory(data.category);
    setImageUrl(data.image_url || '');
    setPublished(data.published);
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSaving(true);

    const result = articleSchema.safeParse({
      title,
      content,
      excerpt: excerpt || undefined,
      category,
      image_url: imageUrl || undefined,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      setIsSaving(false);
      return;
    }

    const slug = generateSlug(title);
    const articleData = {
      title,
      slug,
      content,
      excerpt: excerpt || null,
      category,
      image_url: imageUrl || null,
      published,
      published_at: published ? new Date().toISOString() : null,
      author_id: user?.id,
    };

    try {
      if (isNew) {
        const { error } = await supabase.from('articles').insert(articleData);
        if (error) throw error;
        toast({
          title: 'Articol creat',
          description: 'Articolul a fost salvat cu succes.',
        });
      } else {
        const { error } = await supabase
          .from('articles')
          .update(articleData)
          .eq('id', id);
        if (error) throw error;
        toast({
          title: 'Articol actualizat',
          description: 'Modificările au fost salvate.',
        });
      }
      navigate('/admin');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Eroare la salvare';
      toast({
        title: 'Eroare',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Se încarcă...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-header border-b border-border sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Înapoi la panou</span>
          </Link>
          <div className="flex items-center gap-3">
            {!isNew && published && (
              <Link to={`/articol/${generateSlug(title)}`} target="_blank">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-2" />
                  Previzualizare
                </Button>
              </Link>
            )}
            <Button onClick={handleSubmit} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Se salvează...' : 'Salvează'}
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display text-3xl font-bold mb-8">
            {isNew ? 'Articol Nou' : 'Editează Articolul'}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Titlu *</Label>
              <Input
                id="title"
                placeholder="Titlul articolului"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg"
              />
              {errors.title && (
                <p className="text-destructive text-sm">{errors.title}</p>
              )}
            </div>

            {/* Category & Published */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="category">Categorie *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Alege categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="istorie">Istorie</SelectItem>
                    <SelectItem value="noutati">Noutăți</SelectItem>
                    <SelectItem value="curiozitati">Curiozități</SelectItem>
                    <SelectItem value="opinii">Opinii</SelectItem>
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p className="text-destructive text-sm">{errors.category}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Status publicare</Label>
                <div className="flex items-center gap-3 h-10">
                  <Switch
                    checked={published}
                    onCheckedChange={setPublished}
                    id="published"
                  />
                  <Label htmlFor="published" className="font-normal cursor-pointer">
                    {published ? 'Publicat' : 'Ciornă'}
                  </Label>
                </div>
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="imageUrl">URL Imagine (opțional)</Label>
              <Input
                id="imageUrl"
                type="url"
                placeholder="https://exemplu.ro/imagine.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              {errors.image_url && (
                <p className="text-destructive text-sm">{errors.image_url}</p>
              )}
              {imageUrl && (
                <div className="mt-2 rounded-lg overflow-hidden border border-border max-w-md">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-48 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            {/* Excerpt */}
            <div className="space-y-2">
              <Label htmlFor="excerpt">Rezumat (opțional)</Label>
              <Textarea
                id="excerpt"
                placeholder="O scurtă descriere a articolului..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
              />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="content">Conținut *</Label>
              <Textarea
                id="content"
                placeholder="Scrie conținutul articolului aici..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={15}
                className="font-serif"
              />
              {errors.content && (
                <p className="text-destructive text-sm">{errors.content}</p>
              )}
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
};

export default ArticleEditorPage;
