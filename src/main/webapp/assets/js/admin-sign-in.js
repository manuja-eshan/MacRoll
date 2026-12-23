async function signIn() {
    Notiflix.Loading.pulse("Wait...", {
        clickToClose: false,
        svgColor: '#0284c7'
    });

    let email = document.getElementById("email");
    let password = document.getElementById("password");

    const adminLoginObj = {
        email: email.value,
        password: password.value
    }

    try {
        const response = await fetch("api/admins/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(adminLoginObj)
        });


        if (response.ok) {
            const data = await response.json();
            if(data.status){
                Notiflix.Report.success(
                    'MacRoll',
                    data.message,
                    'Okay', // button title
                    () => {
                        window.location = "admin-dashboard.html"
                    },
                );

            }else{
                Notiflix.Notify.failure(data.message,{
                    position:'center-top'
                });
            }
        } else {
            Notiflix.Notify.failure("Login failed! Please try again",{
                position:'center-top'
            });
        }
    } catch (e) {
        Notiflix.Notify.failure(e.message,{
            position:'center-top'
        });
    }finally {
        Notiflix.Loading.remove();
    }
}
