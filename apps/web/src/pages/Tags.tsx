

import type {
  ReactNode,
} from 'react';





// Internal
import type {
} from '@/system/theme';
import {

} from "@/hooks/context";
import {
  PageShell,
} from "@/components";
import {
  ViewTags,
  ViewTagShell,
  ViewTagsProvider,
  ViewTagsSummaryProvider,
  UpdateTags,
  UpdateTagsProvider,
  UpdateItems,
  UpdateItemsProvider,
  CreateNewProvider,

  // SearchItemsProvider,
} from "@/features";



export function Tags(): ReactNode {
  return (
    <PageShell>
      {/* Update Tag Modal. Rendered on Update Tag Click */}
      <UpdateTagsProvider> <UpdateTags /> </UpdateTagsProvider>

      {/* Update Item Modal. Rendered on Update Item Click */}
      <UpdateItemsProvider route="/tags"> <UpdateItems /> </UpdateItemsProvider>

      {/* Item Search Result Modal. Rendered when Item is searched.*/}
      {/* <SearchItemsProvider route="/tags"><ItemSearchList /></SearchItemsProvider> */}

      {/* Main Page Content */}
      <CreateNewProvider>
        <ViewTagsSummaryProvider>
          <ViewTagsProvider>
            <ViewTagShell>
              <ViewTags />
            </ViewTagShell>
          </ViewTagsProvider>
        </ViewTagsSummaryProvider>
      </CreateNewProvider>
    </PageShell >
  );
}
