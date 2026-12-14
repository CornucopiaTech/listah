
import type {
  ReactNode,
} from 'react';





// Internal
import {
  PageShell,
} from '@/components';

import {
  ViewFilters,
  ViewFiltersShell,
  ViewFiltersProvider,
  ViewFiltersSummaryProvider,
  UpdateFilters,
  UpdateFiltersProvider,
  UpdateItems,
  UpdateItemsProvider,
  CreateNewProvider,
} from "@/features";



export function Filters(): ReactNode {
  return (
    <PageShell>

      {/* Update Filter Modal. Rendered on Update Filter Click */}
      <UpdateFiltersProvider> <UpdateFilters /> </UpdateFiltersProvider>

      {/* Update Item Modal. Rendered on Update Item Click */}
      <UpdateItemsProvider route="/filters"> <UpdateItems /> </UpdateItemsProvider>

      {/* Item Search Result Modal. Rendered when Item is searched.*/}
      {/* <SearchItemsProvider route="/filters"><ItemSearchList /></SearchItemsProvider>
      <AppSectionPaper> */}


      {/* Main Page Content */}
      <CreateNewProvider>
        <ViewFiltersSummaryProvider>
          <ViewFiltersProvider>
            <ViewFiltersShell>
              <ViewFilters />
            </ViewFiltersShell>
          </ViewFiltersProvider>
        </ViewFiltersSummaryProvider>
      </CreateNewProvider>
    </PageShell >
  );
}
