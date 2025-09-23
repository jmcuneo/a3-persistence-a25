## Tree3

https://a3-jackrichard.onrender.com

__I had some strange behavior with Render where occasionally the site throws Not Found errors, 
but after some refreshing, it comes back.__

This application is designed to make simple link trees that you can share with a URL.

It uses GitHub login to determine a username for the authenticated user, and lets them edit 
their page while only allowing them to view other's pages in view-only mode.

You can add, edit, and delete links to the link tree.

The database was implemented in Mongoose, with just one model to define the users, since the users
have a single link tree assigned to them.

The **passport.js** package was used with **passport-github2** (passport-github is deprecated)
for authentication using GitHub. GitHub login seemed to be the best option, as opposed to storing
and requiring users to remember yet another password. Also in this way, I can avoid requiring
creation of usernames. **express-session** was also needed so the app remembered the
logged-in user between requests.

The _biggest challenge_ for this project was properly implementing the authentication and 
researching the need for express-session here, since the logged in information was not
remembered after each refresh.

The other middleware used was **body-parser** which is meant to parse form data sent from 
the frontend pages back to the server.

Bootstrap 4 was used for the CSS framework. I have experience with Bootstrap, 
so it was a clear choice.

### Technical Achievements
- **Tech Achievement 1**: I used OAuth authentication via the GitHub strategy with passport.js.

### Design/Evaluation Achievements
- **Design Achievement 1**: 
    Followed the W3C tips for accessibility as follows...
  1. Provide informative, unique page titles: The two pages have unique titles, dependent on the current url.
  2. Use headings to convey meaning and structure: Headings are arranged correctly in the right semantic order.
  3. Provide sufficient contrast between foreground and background: I checked all contrast and used Bootstrap default colors to ensure compliance.
  4. Don’t use color alone to convey information: Ensured links had underlines for accessibility.
  5. Ensure that interactive elements are easy to identify: Styled all links and buttons correctly to make them identifiable.
  6. Provide clear and consistent navigation options: Navigation is consistent between each page.
  7. Identify page language and language changes: Page language was identified in the HTML.
  8. Use mark-up to convey meaning and structure: Used structure like <nav> and <main> to identify content.
  9.  Use headings and spacing to group related content: Used spacing on the link editing page to grouping is clear for Edit/Deletes.
  10. Ensure that form elements include clearly associated labels: Used aria-labels on all form fields with placeholder values.
  11. Provide clear instructions: Buttons clearly identify purposes and field labels as well.
  12. Create designs for different viewport sizes: Used Bootstrap breakpoint styles to change page for screen sizes.