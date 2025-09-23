function getTree() {
    fetch(`/api/tree/${window.location.href.split('/').at(-1)}`)
        .then(res => res.json())
        .then(data => document.querySelector('#content').innerHTML = formatTree(data))
        .catch(_ => document.querySelector('#content').innerHTML = '<p>This user does not exist.</p>');
}

function formatTree(data) {
    document.title = `${data.username} | Tree3`;

    const links = data.links
        .map(l => data.isOwner
            ? `<form class="form-inline justify-content-center mb-1" action="/api/links" method="post">
                <input type="hidden" name="id" value="${l.id}" />
                <input class="form-control mr-1" name="text" required placeholder="Text to display" type="text" value="${l.text}" />
                <input class="form-control mr-1" name="url" required placeholder="URL" type="url" value="${l.url}" />
                
                <button class="btn btn-success mr-1" name="action" type="submit" value="update">Save</button>
                <button class="btn btn-danger" name="action" type="submit" value="remove">Delete</button>
               </form>`
            : `<a class="d-block text-decoration-underline" href="${l.url}">${l.text}</a>`);

    if (data.isOwner) {
        links.push(`<form class="form-inline justify-content-center" action="/api/links" method="post">
                     <input class="form-control mr-1" name="text" required placeholder="Text to display" type="text" />
                     <input class="form-control mr-1" name="url" required placeholder="URL" type="url" />
                
                     <button class="btn btn-primary" name="action" type="submit" value="create">Add</button>
                    </form>`);
    }

    return `<h1>${data.name}</h1><p class="lead">${data.username}</p>` + links.join('');
}

getTree();