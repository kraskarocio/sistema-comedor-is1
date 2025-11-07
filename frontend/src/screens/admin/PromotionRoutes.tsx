import { useLocation, useRoute } from 'wouter';

import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import PromotionDialogJson from '@/components/Promotions/PromotionDialogJson';
import PromotionDialogFriendly from '@/components/Promotions/friendly/PromotionDialogFriendly';
import { viewToUpsert } from '@/components/Promotions/utils';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import type { PromotionUpsertDTO, PromotionView } from '@/models/Promotion';
import {
  useCreatePromotionMutation,
  useDeletePromotionMutation,
  usePromotionsListQuery,
  useUpdatePromotionMutation,
} from '@/services/usePromotionsQueries';

import PromotionAdminScreen from './PromotionAdminScreen';

export default function PromotionRoutes() {
  const [, navigate] = useLocation();
  const { data: items = [] } = usePromotionsListQuery();

  // match subroutes
  const [, matchNew] = useRoute('/admin/promotions/add');
  const [, matchNewJson] = useRoute('/admin/promotions/new-json');
  const [matchEdit, paramsEdit] = useRoute('/admin/promotions/:id/edit');
  const [matchEditJson, paramsEditJson] = useRoute('/admin/promotions/:id/edit-json');

  const createMutation = useCreatePromotionMutation();
  const updateMutation = useUpdatePromotionMutation();
  const deleteMutation = useDeletePromotionMutation();

  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const editingId = matchEdit ? Number(paramsEdit?.id) : matchEditJson ? Number(paramsEditJson?.id) : undefined;
  const editing: PromotionView | undefined = editingId != null ? items.find((p) => p.id === editingId) : undefined;

  const empty: PromotionUpsertDTO = {
    name: '',
    priority: 100,
    active: true,
    combiningMode: 'STACKABLE',
    startAt: null,
    endAt: null,
    urlImage: '',
    when: { op: 'ge', path: 'cart.subtotal', value: 1000 },
    action: { op: 'percentOff', percent: 10, scopeCategory: null, capCents: null },
  };

  const initial: PromotionUpsertDTO = editing ? viewToUpsert(editing) : empty;

  const openFriendly = !!matchNew || !!matchEdit;
  const openJson = !!matchNewJson || !!matchEditJson;

  return (
    <CommonAdminLayout>
      <PromotionAdminScreen
        onClickNew={() => navigate('/admin/promotions/add')}
        onClickNewJson={() => navigate('/admin/promotions/new-json')}
        onClickEdit={(id) => navigate(`/admin/promotions/${id}/edit`)}
        onClickEditJson={(id) => navigate(`/admin/promotions/${id}/edit-json`)}
        onDelete={async (id) => {
          try {
            await deleteMutation.mutateAsync(id);
            showSnackbar('Promotion deleted', 'success');
          } catch {
            showSnackbar('Could not delete promotion', 'error');
          }
        }}
        deletePending={deleteMutation.isPending}
      />

      {openFriendly && (
        <PromotionDialogFriendly
          open
          initial={initial}
          onClose={() => navigate('/admin/promotions')}
          onSaved={async (dto) => {
            if (editingId != null) {
              await updateMutation.mutateAsync({ id: editingId, dto });
            } else {
              await createMutation.mutateAsync(dto);
            }
            navigate('/admin/promotions');
          }}
        />
      )}
      {openJson && (
        <PromotionDialogJson
          open
          initial={initial}
          onClose={() => navigate('/admin/promotions')}
          onSaved={async (dto) => {
            if (editingId != null) {
              await updateMutation.mutateAsync({ id: editingId, dto });
            } else {
              await createMutation.mutateAsync(dto);
            }
            navigate('/admin/promotions');
          }}
        />
      )}
      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </CommonAdminLayout>
  );
}
