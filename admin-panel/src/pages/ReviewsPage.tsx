import { useState } from 'react';
import { Star } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { AdminReview } from '@/types/admin';
import { formatDate } from '@/utils/format';
import {
  Button,
  PageHeader,
  Panel,
  SegmentedTabs,
  StatusText,
  statusTone,
  TextareaField,
} from '@/components/ui/Primitives';

export function ReviewsPage() {
  const { reviews, updateReviewStatus } = useAdmin();
  const [filter, setFilter] = useState<'all' | AdminReview['status']>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filtered = reviews.filter((r) => (filter === 'all' ? true : r.status === filter));
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews & Ratings"
        description={`Moderate verified customer feedback across Home and Office products · Average rating ${avgRating} / 5.0.`}
      />

      <SegmentedTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All Reviews', count: reviews.length },
          { value: 'Pending', label: 'Pending', count: reviews.filter((r) => r.status === 'Pending').length },
          { value: 'Approved', label: 'Approved', count: reviews.filter((r) => r.status === 'Approved').length },
          { value: 'Hidden', label: 'Hidden', count: reviews.filter((r) => r.status === 'Hidden').length },
        ]}
      />

      <div className="space-y-4">
        {filtered.map((r) => (
          <Panel key={r.id} className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 text-[#5C402C]" aria-label={`${r.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${n <= r.rating ? 'fill-[#5C402C]' : 'text-[#D0C8BC]'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-[#1F1E1C]">{r.title}</span>
                </div>
                <p className="text-[11px] text-[#78736B] mt-1">
                  {r.author} · {r.location} · {r.productName} · {formatDate(r.createdAt)}
                  {r.verifiedPurchase ? ' · Verified purchase' : ''}
                </p>
              </div>
              <StatusText label={r.status} tone={statusTone(r.status)} />
            </div>

            <p className="text-sm text-[#1F1E1C] leading-relaxed max-w-3xl">{r.comment}</p>

            {r.reply && (
              <div className="bg-[#FAF9F6] border border-[#E4DFD6] p-3.5 text-xs text-[#59554F]">
                <span className="font-medium text-[#1F1E1C]">Atelier reply: </span>
                {r.reply}
              </div>
            )}

            <div className="pt-3 border-t border-[#E4DFD6] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1 max-w-lg">
                <TextareaField
                  rows={2}
                  placeholder="Write an official response…"
                  value={replyDrafts[r.id] ?? r.reply ?? ''}
                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [r.id]: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => updateReviewStatus(r.id, 'Hidden', replyDrafts[r.id])}
                >
                  Hide
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    updateReviewStatus(r.id, 'Approved', replyDrafts[r.id] ?? r.reply)
                  }
                >
                  Approve & Save Reply
                </Button>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
