# To Do

- Set up proxy for /api to backend server.
- Setup alt db for persistent data storage.
- Set up internal userId to map to clerk id.

- Add url to the message saved for each request in the database.
- Make sure the user with the bearer token is the same as the user sent in the data being updated.
- Change the type of tags from list of string, to list of tag object. and upon submission, retain on the id from the tag object to send to api.
- Change the type of tags from list of string, to list of tag object. and upon submission, retain on the id from the tag object to send to api.

- Create a mechanism to clone filters.
- For existing items that are being updated, make sure that the the updated item contains at least one tag before submission.
- Define a Settings page to create new tags with properties, update existing tags, and create and update existing filters..
- Filters can be created from tags page or settings page
- Check if adding a new tag to an item being updated/created will add the new tags' properties to the form.
- Ensure that changes to the server is propagated to all clients.
- Fetch all tags and filters when the app is loaded.

## Done

- Add the additional properties when a new tag is added to the form.
- Change the type of tags from list of string, to list of tag object. and upon submission, retain on the id from the tag object to send to api.
- Items can be created from the specific tags page or the specific filter page not the all tags page and the all filter page.
- Create a mechanism to view and update filters.
- Add form validation to ensure a form for new/updating items always has a tag
- Add form validation to ensure a form for new/updating filters always has a name and at least one tag.
- Add service for saved filters
- Add ability to get all saved filters and the number of items that match the filter.
- Add ability to get all distinct tags ad the number of items that match the filter.
- Send error message when server side mutation fails.

<!-- Devops -->
- Conditionally run build engine when specific files are changed.

<!-- Web -->
Define consistent styled components for all pages.

## Cancelled

- Define -1 limit to mean to restriction on the limit to retrieve from page.

## Retired

- Add functionality to add item from items, categories, or tags pages.
- Add landing page for application
- Add better page when no content exists. Current page is blank without prompting user to the fact that no content exists.

- Consider adding category filter and tag filter to the drawer for  page listing items for only a particular tag or category.
- Add breadcrumbs for ease of navigation
- Explore using middleware to set the userId
- Add capability to delete items
  - Add select item capability
  - Add functionality to mark selected item as as deleted
- Add capability to delete multiple items
- Keep a navigation arrow to quickly scroll to the top or the bottom of the page.
- Send auth token with api request
- Add auth token to the query key for all api requests
- Add logo instead of app name in the navbar
- configure api to read the auth token in the web app request
- configure api to verify the auth token in the api request
- Figure out how to deploy using Kubernetes
- Calculate the size of the Virtuoso height from the pageSize and a fixed size per row of the table.
- Add capability to add new property
- Add capability to delete property

<!-- environment: ${{ github.ref == 'refs/heads/master' && 'prod' || github.ref == 'refs/heads/release' && 'release' || 'dev' }} -->

# Done

- Add table for saved filters by user_id
- Pass the output of Tofu that are needed across workflows
- Define home page. Redirect to /categories
- Define categories page as a list of categories and each category can be clicked to get a list of items in the category.
- Define tag page as a list of tags and each tag can be clicked to get a list of items in the tag.
- Add capability to add new item from category page. Let the new item inherit the category from the route query. : Done in modal
- Add capability to add new item from tag page. Let the new item inherit the tag from the route query. : Done in Modal
- Closing the modal should refresh the page and get the new changes to that were made. : query invalidation at successful submission.

- Add capability to delete tag:: Added clear button
- Add capability to delete multiple tags:: Added clear button
- Add mechanism to add new items :: Updated Dialog to add this functionality
- Add capability to add new tag :: Updated Dialog to add this functionality
- Add feedback when form is submitted for adding new item or updating an item. :: Added success alert.
- Define mutation to update item view page
- Add a signin button in the uauthorised page page.
- Add consistency to navbar in the 40* pages.
- Fix the bug that does not allow 'other', 'skean' and 'label' to display in items content : It was not a bug. The pagination was messing with the separation of items by category. This has been reverted.
- Adjust pagination on a per-category basis :: Not done because of the needless complexity.
- Define a modal for creating new items. :: Defined Dialog that displays items
- Define item view page :: Defined Dialog that displays items
- Define the entire content of the item listing inside the link tag. :: Use Dialog box and set background on hover.
- Define secrets to store db connection information
- Pass defined secret to cloud run.
