import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Pencil, Trash2 } from 'lucide-react';
import { IconButton } from '@/shared/ui/button';
import styles from './EntityRow.module.css';

// Row of an entity list. The whole row opens `to`; without it (no permission to edit) it is static.
// editTo: where the pencil goes, when it isn't `to` (e.g. the row opens a detail page).
// avatar: icon element, or { src, fallback } for an image. meta: list of texts. tags: badges.
// actions: more buttons, before the edit and delete ones (in a row with `to`, they must stop the
// click from opening it).
export default function EntityRow({
  avatar,
  title,
  meta = [],
  tags,
  actions,
  to,
  editTo = to,
  entityLabel,
  onDelete,
}) {
  const navigate = useNavigate();
  const [imageFailed, setImageFailed] = useState(false);

  const open = () => navigate(to);

  const handleKeyDown = (e) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      open();
    }
  };

  const stop = (handler) => (e) => {
    e.stopPropagation();
    handler();
  };

  const visibleMeta = meta.filter(Boolean);

  const linkProps = to
    ? { role: 'link', tabIndex: 0, onClick: open, onKeyDown: handleKeyDown }
    : {};

  return (
    <div className={styles.row} {...linkProps}>
      <div className={styles.avatar}>
        {avatar?.src
          ? (imageFailed
            ? avatar.fallback
            : <img src={avatar.src} alt="" onError={() => setImageFailed(true)} />)
          : avatar}
      </div>

      <div className={styles.info}>
        <div className={styles.title}>{title}</div>

        {visibleMeta.length > 0 && (
          // nbsp before the dot: lines break after it, never start with it
          <div className={styles.meta}>
            {visibleMeta.join('\u00A0· ')}
          </div>
        )}

        {tags && <div className={styles.tags}>{tags}</div>}
      </div>

      <div className={styles.actions}>
        {actions}

        {editTo && (
          <span className={styles.edit}>
            <IconButton
              icon={Pencil}
              label={`Editar ${entityLabel}`}
              onClick={stop(() => navigate(editTo))}
            />
          </span>
        )}

        {onDelete && (
          <IconButton
            icon={Trash2}
            label={`Eliminar ${entityLabel}`}
            variant="danger"
            onClick={stop(onDelete)}
          />
        )}
      </div>
    </div>
  );
}
