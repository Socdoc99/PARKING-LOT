# PARKING LOT

Prototipo académico (trabajo final de curso, aún sin terminar) de un sistema de reserva de espacios de parqueadero, con roles diferenciados para conductores y administradores.

## Qué hace

Permite a un conductor consultar y reservar espacios de parqueadero disponibles, filtrando por tipo de vehículo, mientras un administrador gestiona los parqueaderos y sus espacios. La autenticación distingue entre ambos roles (`CONDUCTOR` / `ADMIN`) mediante un modelo de usuario personalizado basado en email.

## Stack

**Backend:** Django 4.2 + Django REST Framework, autenticación con JWT (`djangorestframework-simplejwt`), PostgreSQL, `django-cors-headers`, `python-decouple` para variables de entorno.
**Frontend:** Angular 17 + Ionic 7.

## Cómo ejecutarlo

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # o source venv/bin/activate en Linux/Mac
pip install -r requirements.txt
cp .env.example .env   # completar DB_NAME, DB_USER, DB_PASSWORD y SECRET_KEY
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## Estado del proyecto

En desarrollo, sin terminar. El backend tiene modelos, permisos y lógica de negocio implementados (parqueaderos, espacios, reservas). El frontend está en una etapa más temprana.
