
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        APP_IMAGE = 'task-manager:ci-node22'
        CONTAINER_NAME = 'task-manager-ci-test'
        APP_PORT = '3002'
    }

    stages {
        stage('1 - Checkout') {
            steps {
                checkout scm
            }
        }

        stage('2 - Setup') {
            steps {
                bat 'node --version'
                bat 'npm --version'
                bat 'docker --version'
                bat 'npm ci'
                bat 'if not exist artifacts mkdir artifacts'

                script {
                    if (env.CHANGE_ID) {
                        echo 'Pull Request Build'
                        env.CONTAINER_NAME = 'task-manager-pr-test'
                        env.APP_PORT = '3002'
                        env.APP_IMAGE = 'task-manager:ci-node22'

                    } else if (env.TAG_NAME) {
                        echo "Release Build: ${env.TAG_NAME}"
                        env.CONTAINER_NAME = 'task-manager-release-test'
                        env.APP_PORT = '3004'
                        env.APP_IMAGE = "task-manager:${env.TAG_NAME}"

                    } else if (env.BRANCH_NAME == 'dev') {
                        echo 'Development Build'
                        env.CONTAINER_NAME = 'task-manager-dev-test'
                        env.APP_PORT = '3003'
                        env.APP_IMAGE = 'task-manager:ci-node22'

                    } else if (env.BRANCH_NAME?.startsWith('feature/')) {
                        echo "Feature Branch Build: ${env.BRANCH_NAME}"
                        env.CONTAINER_NAME = 'task-manager-feature-test'
                        env.APP_PORT = '3005'
                        env.APP_IMAGE = 'task-manager:ci-node22'

                    } else {
                        error("Unsupported branch or tag: ${env.BRANCH_NAME}")
                    }
                }
            }
        }

        stage('3 - Parallel Builds') {
            parallel {
                stage('Build Node 22') {
                    steps {
                        bat 'docker build --build-arg NODE_VERSION=22 -t task-manager:ci-node22 .'
                    }
                }

                stage('Build Node 24') {
                    steps {
                        bat 'docker build --build-arg NODE_VERSION=24 -t task-manager:ci-node24 .'
                    }
                }
            }
        }

        stage('4 - Run Docker') {
            steps {
                script {
                    bat(
                        returnStatus: true,
                        script: 'docker rm -f %CONTAINER_NAME% 2>NUL'
                    )

                    bat 'docker run -d --name %CONTAINER_NAME% -p %APP_PORT%:3000 %APP_IMAGE%'
                }
            }
        }

        stage('5 - Smoke Test') {
            steps {
                bat 'powershell -NoProfile -Command "Start-Sleep -Seconds 10"'

                script {
                    def result = bat(
                        returnStatus: true,
                        script: 'set PORT=%APP_PORT% && npm test > artifacts\\smoke-test.txt 2>&1'
                    )

                    bat 'type artifacts\\smoke-test.txt'

                    if (result != 0) {
                        error('SMOKE TEST FAILED')
                    }
                }
            }
        }

        stage('6 - Archive Artifacts') {
            steps {
                script {
                    writeFile(
                        file: 'artifacts/pipeline-report.txt',
                        text: """Task Manager CI/CD Pipeline
Build: ${env.BUILD_NUMBER}
Branch: ${env.BRANCH_NAME ?: 'N/A'}
Pull Request: ${env.CHANGE_ID ?: 'N/A'}
Tag: ${env.TAG_NAME ?: 'N/A'}
Docker Image: ${env.APP_IMAGE}
Result: PASSED
"""
                    )
                }

                archiveArtifacts(
                    artifacts: 'artifacts/**',
                    fingerprint: true
                )
            }
        }

        stage('7 - Cleanup') {
            steps {
                script {
                    bat(
                        returnStatus: true,
                        script: 'docker rm -f %CONTAINER_NAME% 2>NUL'
                    )
                }
            }
        }
    }

    post {
        always {
            script {
                bat(
                    returnStatus: true,
                    script: 'docker rm -f %CONTAINER_NAME% 2>NUL'
                )

                archiveArtifacts(
                    artifacts: 'artifacts/**',
                    allowEmptyArchive: true,
                    fingerprint: true
                )
            }
        }

        success {
            echo 'CI/CD PIPELINE: PASSED'
        }

        failure {
            echo 'CI/CD PIPELINE: FAILED'
        }
    }
}
