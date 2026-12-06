terraform {
  backend "gcs" {
    bucket = "0trust-dev-tfstate"
    prefix = "labs/template-lab"
  }
}
