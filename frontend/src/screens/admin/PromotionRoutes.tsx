import { Snackbar } from '@mui/material';
import * as React from 'react';
import { useLocation, useRoute } from 'wouter';

import PromotionDialogJson from '@/components/Promotions/PromotionDialogJson';
import PromotionDialogFriendly from '@/components/Promotions/friendly/PromotionDialogFriendly';
import { errorToString, viewToUpsert } from '@/components/Promotions/utils';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import type { PromotionUpsertDTO, PromotionView } from '@/models/Promotion';
import PromotionsScreen from '@/screens/PromotionsScreen';
import {
  useCreatePromotionMutation,
  usePromotionsListQuery,
  useUpdatePromotionMutation,
} from '@/services/usePromotionsQueries';

export default function PromotionRoutes() {
  const [, navigate] = useLocation();
  const { data: items = [] } = usePromotionsListQuery();

  // match subroutes
  const [, matchNew] = useRoute('/admin/promotions/new');
  const [, matchNewJson] = useRoute('/admin/promotions/new-json');
  const [matchEdit, paramsEdit] = useRoute('/admin/promotions/:id/edit');
  const [matchEditJson, paramsEditJson] = useRoute('/admin/promotions/:id/edit-json');

  const createMutation = useCreatePromotionMutation();
  const updateMutation = useUpdatePromotionMutation();

  const editingId = matchEdit ? Number(paramsEdit?.id) : matchEditJson ? Number(paramsEditJson?.id) : undefined;
  const editing: PromotionView | undefined = editingId != null ? items.find((p) => p.id === editingId) : undefined;

  const empty: PromotionUpsertDTO = {
    name: '',
    priority: 100,
    active: true,
    combiningMode: 'STACKABLE',
    startAt: null,
    endAt: null,
    when: { op: 'ge', path: 'cart.subtotal', value: 1000 },
    action: { op: 'percentOff', percent: 10, scopeCategory: null, capCents: null },
  };

  const initial: PromotionUpsertDTO = editing ? viewToUpsert(editing) : empty;

  const [err, setErr] = React.useState<string | null>(null);

  const openFriendly = !!matchNew || !!matchEdit;
  const openJson = !!matchNewJson || !!matchEditJson;

  return (
    <CommonAdminLayout>
      <PromotionsScreen
        onClickNew={() => navigate('/admin/promotions/new')}
        onClickNewJson={() => navigate('/admin/promotions/new-json')}
        onClickEdit={(id) => navigate(`/admin/promotions/${id}/edit`)}
        onClickEditJson={(id) => navigate(`/admin/promotions/${id}/edit-json`)}
      />

      {openFriendly && (
        <PromotionDialogFriendly
          open
          initial={initial}
          onClose={() => navigate('/admin/promotions')}
          onSaved={async (dto) => {
            try {
              if (editingId != null) {
                await updateMutation.mutateAsync({ id: editingId, dto });
              } else {
                await createMutation.mutateAsync(dto);
              }
              navigate('/admin/promotions');
            } catch (e) {
              setErr(errorToString(e));
            }
          }}
        />
      )}

      {openJson && (
        <PromotionDialogJson
          open
          initial={initial}
          onClose={() => navigate('/admin/promotions')}
          onSaved={async (dto) => {
            try {
              if (editingId != null) {
                await updateMutation.mutateAsync({ id: editingId, dto });
              } else {
                await createMutation.mutateAsync(dto);
              }
              navigate('/admin/promotions');
            } catch (e) {
              setErr(errorToString(e));
            }
          }}
        />
      )}

      <Snackbar open={!!err} onClose={() => setErr(null)} autoHideDuration={3500} message={err ?? ''} />
    </CommonAdminLayout>
  );
}
