# 🛒 TechStore Backend - API de Gestión Administrativa

Este es el núcleo de la plataforma TechStore, un sistema de gestión empresarial (ERP) ligero diseñado para administrar múltiples sucursales, inventarios complejos y control de acceso basado en atributos (ABAC).

## 🚀 Tecnologías Principales

- **Framework:** NestJS (Node.js)
- **Base de Datos:** PostgreSQL
- **ORM:** TypeORM
- **Seguridad:** JWT (JSON Web Tokens), bcrypt
- **Arquitectura:** Modular, basada en servicios y repositorios.
- **Contenedores:** Docker & Docker Compose

## 🛠️ Características Principales

- **Control de Acceso (ABAC/RBAC):** Implementación de guards personalizados para restringir acciones según el rol (Admin, Gerente, Empleado, Auditor) y atributos de la tienda.
- **Gestión Multi-Tienda:** Relación Many-to-Many entre productos y sucursales. Un producto puede existir en múltiples tiendas con un solo registro.
- **Sistema de Auditoría:** Registro de acciones críticas para seguimiento de seguridad.
- **Seguridad Avanzada:** Soporte para MFA (Multi-Factor Authentication).
- **Configuración Robusta:** Uso de `@nestjs/config` para gestión de variables de entorno.

## 📋 Requisitos Previos

- [Docker](https://www.docker.com/) y [Docker Compose](https://docs.docker.com/compose/) instalados.
- [Node.js](https://nodejs.org/) (opcional, para desarrollo local fuera de contenedores).

## ⚙️ Configuración e Instalación

1.  **Variables de Entorno:**
    Copia el archivo de ejemplo y configura tus credenciales:
    ```bash
    cp .env.example .env
    ```

2.  **Levantar el entorno con Docker:**
    ```bash
    docker compose up -d --build
    ```
    Esto levantará la API en el puerto `3000` y una instancia de PostgreSQL en el `5432`.

## 📂 Estructura del Proyecto

- `src/auth`: Lógica de autenticación, JWT y MFA.
- `src/users`: Gestión de usuarios y perfiles.
- `src/products`: CRUD de productos con lógica ABAC.
- `src/stores`: Administración de sucursales.
- `src/roles`: Gestión de roles y permisos.
- `src/audit`: Servicio de logs de auditoría.

## 📜 Licencia

Este proyecto está bajo la licencia MIT.
