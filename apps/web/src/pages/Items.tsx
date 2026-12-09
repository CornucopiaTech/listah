

import type {
  ReactNode,
} from 'react';






// Internal
import {
  PageShell,
} from "@/components";
import {
  ViewItems,
  ViewItemsShell,
  ViewItemsProvider,
  UpdateItems,
  UpdateItemsProvider,
  CreateNewProvider,
} from "@/features";




// ToDo. Read the url and find out if a filter or tag is being looked at and then add the tags associated with the tag or filter to the create new item form
// ToDo: Add the functionality for inheriting properties from an existing filter.

export function Items(): ReactNode {
  return (
    <PageShell>
      {/* Update Item Modal. Rendered on Update Item Click */}
      <UpdateItemsProvider route="/items"> <UpdateItems /> </UpdateItemsProvider>

      {/* Item Search Result Modal. Rendered when Item is searched.*/}
      {/* <SearchItemsProvider route="/items"><ItemSearchList /></SearchItemsProvider> */}

      {/* Main Page Content */}
      <CreateNewProvider>
        <ViewItemsProvider>
          <ViewItemsShell>
            <ViewItems />
          </ViewItemsShell>
        </ViewItemsProvider>
      </CreateNewProvider>
    </PageShell>
  );
}
