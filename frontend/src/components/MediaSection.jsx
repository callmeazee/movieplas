import { motion } from 'framer-motion';
import MovieCard from './MovieCard';
import SkeletonCard from './SkeletonCard';

const MediaSection = ({
  title,
  items,
  isLoading,
  onFavorite,
  favoriteIds = new Set(),
  showFavorite = false,
  showMediaTag = false,
  enableHoverPreview = false
}) => {
  return (
    <section className="section-block">
      <div className="section-head">
        <h2>{title}</h2>
      </div>

      <div className="scroll-row">
        {isLoading
          ? Array.from({ length: 8 }).map((_, index) => <SkeletonCard key={`sk-${index}`} />)
          : items.map((item, index) => {
              const mediaType = item.media_type || item.mediaType || 'movie';
              const tmdbId = item.id || item.tmdbId;
              const key = `${mediaType}-${tmdbId}-${index}`;

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: index * 0.03 }}
                >
                  <MovieCard
                    item={item}
                    onFavorite={onFavorite}
                    isFavorite={favoriteIds.has(`${mediaType}-${tmdbId}`)}
                    showFavorite={showFavorite}
                    showMediaTag={showMediaTag}
                    enableHoverPreview={enableHoverPreview}
                  />
                </motion.div>
              );
            })}
      </div>
    </section>
  );
};

export default MediaSection;
