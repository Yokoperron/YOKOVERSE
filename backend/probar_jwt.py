
import json
import urllib.request
import urllib.error
from getpass import getpass

BASE_URL = "http://127.0.0.1:8000"

# 1. Solicitar credenciales
usuario = input("Usuario: ")
contrasena = getpass("Contraseña: ")

# 2. Obtener los tokens JWT
datos_login = json.dumps({
    "username": usuario,
    "password": contrasena
}).encode("utf-8")

solicitud_login = urllib.request.Request(
    f"{BASE_URL}/api/token/",
    data=datos_login,
    headers={"Content-Type": "application/json"},
    method="POST"
)

try:
    with urllib.request.urlopen(solicitud_login) as respuesta:
        tokens = json.loads(respuesta.read().decode("utf-8"))

    access = tokens["access"]
    print("\n¡Access Token obtenido correctamente!")

    # 3. Crear un videojuego utilizando JWT
    videojuego = {
        "nombre": "Prueba JWT",
        "descripcion": "Videojuego creado mediante autenticacion JWT.",
        "precio": "1000.00",
        "fecha_lanzamiento": "2026-12-07",
        "categoria": 1,
        "plataformas": [1],
        "disponibilidad": "MULTIPLATAFORMA",
        "activo": True
    }

    datos = json.dumps(videojuego).encode("utf-8")

    solicitud = urllib.request.Request(
        f"{BASE_URL}/api/videojuegos/",
        data=datos,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {access}"
        },
        method="POST"
    )

    with urllib.request.urlopen(solicitud) as respuesta:
        print("\nEstado HTTP:", respuesta.status)
        print("Respuesta:", respuesta.read().decode("utf-8"))

except urllib.error.HTTPError as error:
    print("\nError HTTP:", error.code)
    print(error.read().decode("utf-8"))

except Exception as error:
    print("\nError:", error)
