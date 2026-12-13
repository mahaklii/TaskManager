
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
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
                        script: 'docker rm -f task-manager-ci-test 2>NUL'
                    )

                    bat 'docker run -d --name task-manager-ci-test -p 3002:3000 task-manager:ci-node22'

                    echo 'Checking Docker container status...'
                    bat 'docker ps -a'

                    echo 'Checking application logs...'
                    bat 'docker logs task-manager-ci-test'
                }
            }
        }

        stage('5 - Smoke Test') {
            steps {
                bat 'powershell -NoProfile -Command "Start-Sleep -Seconds 10"'

                script {
                    def result = bat(
                        returnStatus: true,
                        script: 'set PORT=3002 && npm test > artifacts\\smoke-test.txt 2>&1'
                    )

                    bat 'type artifacts\\smoke-test.txt'

                    if (result != 0) {
                        echo 'Smoke test failed. Collecting Docker diagnostics...'
                        bat(
                            returnStatus: true,
                            script: 'docker ps -a'
                        )
                        bat(
                            returnStatus: true,
                            script: 'docker logs task-manager-ci-test'
                        )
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
Docker Image: task-manager:ci-node22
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
                        script: 'docker rm -f task-manager-ci-test 2>NUL'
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
                    script: 'docker rm -f task-manager-ci-test 2>NUL'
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
