window.onload = function () {
    let email = "";
    let password = "";

    let cookies = document.cookie;

    if (cookies != null) {
        let cookieArray = cookies.split("; ");

        for (let i = 0; i < cookieArray.length; i++) {
            let oneCookie = cookieArray[i];
            if (oneCookie.startsWith("remember_email=")) {
                email = oneCookie.replace("remember_email=", "");
            }
            if (oneCookie.startsWith("remember_password=")) {
                password = oneCookie.replace("remember_password=", "");
            }
        }
    }

    if (email != null && password != null) {
        document.getElementById("email").value = email;
        document.getElementById("password").value = password;
        document.getElementById("rememberMe").checked = true;
    }

};


async function signIn() {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });

    let email = document.getElementById("email");
    let password = document.getElementById("password");
    let rememberMe = document.getElementById("rememberMe");

    const userLoginObj = {
        email: email.value,
        password: password.value,
        rememberMe: rememberMe.checked
    }

    try {
        const response = await fetch("api/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(userLoginObj)
        });


        if (response.ok) {
            const data = await response.json();
            if (data.status) {
                Notiflix.Report.success(
                    'MacRoll',
                    data.message,
                    'Okay', // button title
                    () => {
                        window.location = "index.html"
                    },
                );

            } else {
                Notiflix.Notify.failure(data.message, {
                    position: 'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Login failed! Please try again", {
                position: 'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message, {
            position: 'center-top'
        });
    } finally {
        Notiflix.Loading.remove();
    }
}
