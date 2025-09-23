Assignment 3 - Persistence: Two-tier Web Application with Database, Express server, and CSS template


## Grace Robinson Web Application Bucket List

My Railway link: https://a3-gracerobinson-production.up.railway.app/

Include a very brief summary of your project here:
The goal of this application is to provide the user with a bucket list where the user can add the goal that they wish to have on their bucket list, the estimated cost of the goal, the ideal year of completion for this goal, the category that this goal falls under, and the priority of this goal. Once this goal is added two additional feilds are derived, how many years unitl the goal will be completed by and how much money should be saved up each month so that the user can reach the estimated cost by the year they want to complete this goal by. All of the data that is entered into a user account is specific to the user and is displayed on the page in a table. Another feature on this application is an update button that allows the user to update the goal, cost, year of the goal, category, and priority, with the derived feilds updating automatically after the change. The user is also allowed to delete the goal that they make. I would say that the biggest challenge that I faced was implementing GitHub OAuth athentification and making sure that the application was accessible. I used two different authentification strategies. The first one that I did was the local authentication with sessions that took an email and password and logged the user in based on that information because it was easier to do. There are 2 dummy accounts already created in the application, which are also displayed on the login for someone to test out. However, there is also a way for the user to create an account and that is just by simply typing in an email and password and from there an account is created for them is the email is not already being used. Then, I also implemented GitHub OAuth with passport because I wanted to achieve the technical achievement. The CSS framework that I used was Bootstrap because I have used it before in the past and know that it provide good styling that makes everything look a lot more professional. However, I did implement some of my own CSS styling to add some basic sytle additions like body styling for background color and font, as well as making the boxes have rounded corners, and increasing the minimum height of form controls and buttons to increase accessibility. Here is a list of Express middleware packages that I used: express.json() which I used to parse incoming JSON requests to make sure that data from forms and fetch call can be read. express.urlencoded() which I used to parse URL encoded from POST requests. express.static() which I used to serve static files. express-session which I used to manage session and make sure that through different requests users are able to stay logged in. dotenv which I used to load environment variables. I also created a new requireAuth function which verifies req.session.userId in order to check if a user is logged in. I used multiple different types of input tags including text, number, email, password, submit, etc. I also used form fields of various flavors including `<input>`, radio buttons, and `<select>` for drop down menu. Also, this application successfully implements a Server, created using Express and persistent data storage in between server sessions using mongodb.
Image of the login page below:
<img src="images/login.png"/>
Image of the index/home page below:
<img src="images/home.png"/>


## Technical Achievements
- **Tech Achievement 1**: I used OAuth authentication via the GitHub strategy for the log in process. However, I also still have dummy accounts that can be used to log in. On the site itself there are instructions for how to log in and I also have it so that if the user logs in with an email and password that are not the dummy accounts, it will create an account for them automatically. So, basically there is two ways that a user can log into the application and that is one through the GitHub authentication, or through an account that they create/dummy account already created. The dummy accounts can be seen on the login page for practice with the application and to see how it works. I deployed on Railway instead of on Render as well. Honestly, I think Render might have been easier because I ran into a lot of issue with variables because of GitHub OAuth and MongoDB with my .env file. I don't know if there was anything necessarily better about using Railway compared to Render, but it did take some time to figure out. I also was able to get 100% in all four lighthouse tests required for this assignment on both the index and login pages. The images to prove this can be seen below:
<img src="images/login_lighthouse.png"/>
<img src="images/index_lighthouse.png"/>

### Design/Evaluation Achievements
- **Design Achievement 1**: 

1. I made there be more descriptive page titles, like `<title>Log in – Bucket List</title>` and `<title>Dashboard – Bucket List</title>`, to satisfy this W3C Web Accessibility Initiative for providing informative, unique page titles.

2. I also made sure that the GitHub button for OAuth link had a clear name. This is the piece of code that I have for it: `<a class="btn btn-dark" href="/auth/github" aria-label="Continue with GitHub">Continue with GitHub</a>` This satisfies this W3C Web Accessibility Initiative for making link text meaningful.

3. Another thing that I did was make it so that buttons had a minimum height to give them padding to make it easier to see and utilize the button. This is the change that was made in main.css: `.btn, .form-control, .form-select {
  min-height: 44px;
}` This change satisfies this W3C Web Accessibility Initiative for ensuring that interactive elements are easy to identify.

4. I also ensured single `<h1>` per page like this, `<h1 class="h4 mb-4 text-center">Log in</h1>`, while also using `<h2>`, like this `<h2 class="h5 mb-3">Add a Goal to your Bucket List</h2>`, to structure the page an content in a good way. This satisfies this W3C Web Accessibility Initiative for using headings and spacing to group related content.

5. Another thing that I did was add headings and roles to these headings to create more structure within the application. Headings were added in both the login.html and the index.html. An example of the heading for login.html is: 
`<header>`
    `<nav class="navbar navbar-dark bg-dark" role="navigation" aria-label="Primary">`
      `<div class="container">`
        `<span class="navbar-brand">🪣 Bucket List 🪣</span>`
      `</div>`
    `</nav>`
  `</header>`
  This satisfies this W3C Web Accessibility Initiative for using headings to convey meaning and structure.

  6. I also made sure that screen readers were able to identify what was being changed in regards to the two buttons, Update and Delete. This is what the buttons look like now: `<td><button type="button" class="upd-btn btn btn-warning btn-sm" data-id="${dataId}" aria-label="Update goal: ${safeGoal}">Update</button></td>`
  `<td><button type="button" class="del-btn btn btn-danger btn-sm" data-id="${dataId}" aria-label="Delete goal: ${safeGoal}">Delete</button></td>` This satisfies this W3C Web Accessibility Initiative for ensuring that all interactive elements are keyboard accessible.

  7. I also made it so that each row in the table was a row header so that screen readers would be able to navigate it easier. This is a snippet of the change made: `const safeGoal = (goal ?? "").replace(/"/g, "&quot;");`
    `tr.innerHTML = `
      `<th scope="row">${safeGoal || "Goal"}</th>`
  This satisfies this W3C Web Accessibility Initiative for using mark-up to convey meaning and structure.

  8. Another big change made was providing instructions for how to login and how to add goals to the bucket list. An example in the index.html is this: `<section class="mb-3" aria-labelledby="howToAddGoal">`
            `<h3 id="howToAddGoal" class="h6">How to add a goal</h3>`
            `<ol class="mb-0">`
              `<li>Describe your goal in a few words (e.g., “Visit Mars”)</li>`
              `<li>Enter the <strong>total estimated cost</strong> as a number (e.g., <code>2500</code>)</li>`
              `<li>Enter a <strong>4-digit year</strong> you’d like to finish by (e.g., <code>2027</code>)</li>`
              `<li>Choose a <strong>category</strong> and <strong>priority</strong></li>`
              `<li>Select <strong>Add Goal</strong></li>`
            `</ol>`
          `</section>`
  This satisfies this W3C Web Accessibility Initiative for providing clear instructions.

  9. Another thing that I added was a place to tell the user that the password or email that they entered was wrong. This can be see here: `const errMsg = document.getElementById("err")`
        `if (errMsg) {
          errMsg.textContent = "Invalid email or password"
          errMsg.classList.remove("d-none")
          errMsg.style.display = "block"
        }`
  This satisfies this W3C Web Accessibility Initiative for providing easily identifiable feedback.

  10.  Another thing was done was to ensure that there was good color contrast between different backgrounds and text. So, majority of words are dark on light background and dark background words are light. Here is an example: `<span id="welcome" class="text-light small"></span>` This satisfies this W3C Web Accessibility Initiative for providing sufficient contrast between foreground and background.
  
  11.  I also made sure that parts of a form were easy to identify with input boxes, select category, check boxes. A sample of what I did can be seen here: `<div class="col-12 col-md-4">
              <label for="date" class="form-label">Ideal Completion Year</label>
              <input type="number" id="date" class="form-control" required>
            </div>`
  This satisfies this W3C Web Accessibility Initiative for ensuring that form elements include clearly associated labels.

  12.  Another thing that I did was make sure that there was a label for form controls. Here is an example: `<label for="email" class="form-label">Email *</label>
                <input id="email" name="email" type="email" class="form-control" required autocomplete="email" aria-describedby="emailHelp">`
  This satisfies this W3C Web Accessibility Initiative for associating a label with every form control.


On both the login page and the home page I used contrast to make sure that each area that needed to be seen and highlighted was displayed really clearly. For the login page all of the important information is shown in a white box that is in the center of the page. In this box you can find instructions and parts where the user must interact with in order to sign in to the application. Once signed in the user is taken to the home page where there are two different boxes that hold important information for the user. One box has all of the stuff where the user should input information in order to add a goal and the second box highlights all of the goals/data that has been added. There is clear contrast in the buttons on that page as well as they clearly indicate that actions can be taken as add goal is green, delete is red, and update is yellow.

Proximity is also used to distinguish certain elements from other elements. On the login page the email and password block are clearly separated by their labels, fields, and texts are all separated and clearly blocked by separate `<div>`. On the home page, all of the places for inputs and selection are also clearly separated by `<div>` which makes the distinction of what is a part of what. Also, as explained earlier, there are two different boxes that indicate that one place is for entering information, and one box is for displaying the results. Also, in regards to the buttons, the update and delete buttons are right next to each other and they are also right next to the goal that they correspond to so the user knows exactly which goal they are deleting and/or updating.

The design elements that I repeatedly used throughout my site are there to ensure that all the pages feel cohesive. Since I used Bootstrap I was able to make sure that fonts were consistent, being the same size and style. I was also able to make sure that all buttons have the same look with their corners being rounded, same padding, and style elements like boldness, font, and size. Also, on both the login and the home pages, as I have been mentioning, there are boxes that highlight information and those boxes have the same styling with them being centered and having the same shadows. Also, there is a navbar/header that is consistent in color and some text on both the login and the home page. All of this creates consistency and cohesiveness. 

I used alignment to organize information and/or increase contrast for particular elements in order to help make the site look better and more cohesive. Throughout the whole site, left alignment is used. On the login and home page it can be seen that in all places everything is left aligned including text, input fields, results. The only parts that are centered are the boxes that display the content on the pages. The other spot where there is content that is not left aligned is the logout and welcome user message in the header that is right aligned. The reason for this is to make it so that there is a nice balance to everything on the page. All of the alignment choices make the page more organized and balanced.

