Assignment 3 - Persistence: Two-tier Web Application with Database, Express server, and CSS template
===

## Library Book Records - Marie Hearst

Your Render link https://a3-mariehearst-a25.onrender.com/login

The project records a full name, a book tile, the time book was checked out, and the time the book was returned. The login screen uses the username 'admin' and the password 'password123' for maximum security.
To help with this password feature, I installed bcrypt to encrypt passwords as well as express-session to manage sessions securely.

I was challenged when I imported my server to use mongoDB and express. It was hard to get the env file to work because of a simple name missmatch which annoyed me for a while.
Another challenge was deploying on render, as there was an issue with the package.json saying I required the env file, which doesnt make sense on render so I fixed that. 

I used the Bulma CSS framework because it had a dark and light mode which I thought was interesting and could adapt to peoples preference.


## Technical Achievements
- **Tech Achievement 1**: I achieved 100% on performance, accessibility, best practice, and SEO. The hardest of which was SEO, as I needed to implement a robots.txt as well as more metadata for scrappers to read.
![img.png](lighthouse.png)

### Design/Evaluation Achievements
- **Design Achievement 1**: I followed the following tips from the W3C Web Accessibility Initiative. 
  - Writing - Provide informative, unique page titles. The Library login is the login and the Library database is the database.
  - Writing - Provide clear instructions. The log in states that it needs the username and password. The database inputs also give clear instructions on how to import a new book.
  - Writing - Keep content clear and concise. There are no paragraphs of text. Each form is simply titled and the data is kept in a clean table.
  - Writing - Use headings to convey meaning and structure. There are titles for the library as well as a subtitle to give some direction.
  - Design - Don’t use color alone to convey information. Nothing is color dependant. Each table column is labeled with text instead of color coordinated. While the buttons are different colors in the table, they are still clearly labeled.
  - Design - Ensure that interactive elements are easy to identify. Clickable buttons in the table are clearly buttons as opposed to just text.
  - Design - Ensure that form elements include clearly associated labels. Each form is labeled.
  - Design - Provide easily identifiable feedback. When the login is incorrect, it will say so.
  - Develop - Associate a label with every form control. Each form is labeled.
  - Develop - Use mark-up to convey meaning and structure. Headings and tables are used to make the site easily parsable.
  - Develop - Reflect the reading order in the code order. The submission for new books comes before the table of books.
  - Develop - Help users avoid and correct mistakes. The edit button lets users fix something if they imported it wrong.


