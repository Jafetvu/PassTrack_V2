pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        COMPOSE_PROJECT_NAME = 'passtrack'
        COMPOSE_FILE = 'docker-compose.yml'
    }

    stages {
        stage('Pruebas automatizadas') {
            steps {
                sh '''
                    docker run --rm \
                      -v "$PWD/PassTrack_backend:/src:ro" \
                      -v passtrack-m2-cache:/root/.m2 \
                      maven:3.9-eclipse-temurin-21 \
                      sh -c 'mkdir -p /work && tar -C /src --exclude=target --exclude=node_modules --exclude=dist -cf - . | tar -C /work -xf - && cd /work && mvn -B test'
                '''
                sh '''
                    docker run --rm \
                      -e VITE_BASE_PATH=/passtrack/ \
                      -e VITE_API_BASE_URL=https://vante.duckdns.org/passtrack-api \
                      -v "$PWD/PassTrack_frontend:/src:ro" \
                      -v passtrack-npm-cache:/root/.npm \
                      node:20-alpine \
                      sh -c 'mkdir -p /work && tar -C /src --exclude=target --exclude=node_modules --exclude=dist -cf - . | tar -C /work -xf - && cd /work && npm ci && npm run lint && npm run build'
                '''
            }
        }

        stage('Verificar imagenes (test)') {
            when {
                branch 'test'
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        docker network inspect vante-net >/dev/null 2>&1 || docker network create vante-net
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" build
                    '''
                }
            }
        }

        stage('Detener servicios') {
            when {
                branch 'prod'
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Deteniendo servicios...'
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" down --remove-orphans || true
                    '''
                }
            }
        }

        stage('Eliminar imagenes') {
            when {
                branch 'prod'
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Eliminando imagenes anteriores de PassTrack...'
                        IMAGES=$(docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" config --images | grep '^passtrack-' | sort -u)
                        for IMAGE in $IMAGES; do
                            echo "Eliminando imagen: $IMAGE"
                            docker rmi -f "$IMAGE" || true
                        done
                    '''
                }
            }
        }

        stage('Construir proyecto') {
            when {
                branch 'prod'
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Construyendo nuevas imagenes...'
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" build --no-cache
                    '''
                }
            }
        }

        stage('Levantar servicios') {
            when {
                branch 'prod'
            }
            steps {
                withCredentials([file(credentialsId: 'passtrack-env', variable: 'ENV_FILE')]) {
                    sh '''
                        echo 'Levantando contenedores...'
                        docker network inspect vante-net >/dev/null 2>&1 || docker network create vante-net
                        docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file "$ENV_FILE" up -d
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline de PASSTRACK completado correctamente en la rama ${env.BRANCH_NAME}."
        }
        failure {
            echo "Pipeline de PASSTRACK fallido en la rama ${env.BRANCH_NAME}. Revisar la etapa que fallo en el registro de la ejecucion."
        }
        always {
            echo "Ejecucion ${env.BUILD_NUMBER} de PASSTRACK finalizada con resultado ${currentBuild.currentResult}."
        }
    }
}
