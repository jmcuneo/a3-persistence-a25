fetch('/user')
    .then(res => res.json())
    .then(user => {
        document.querySelector('#logout').style.display = user.isLoggedIn ? 'block' : 'none';
    });